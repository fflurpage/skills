import postcss, { type ChildNode, type Root } from 'postcss';
import valueParser from 'postcss-value-parser';

type SourceFiles = Record<string, string>;
type TypographyProperty = { property: string; source: string; value: string };
const typographyProperties = new Set(['font-family', 'font-weight', 'font-size', 'line-height', 'letter-spacing']);

// Resolve imports against the caller-provided source map. The adapter controls
// which files are available; this module does not access the filesystem or network.
function importPath(from: string, relative: string): string {
	const parts = from.split('/').slice(0, -1);
	for (const part of relative.split('/')) {
		if (part === '..') parts.pop();
		else if (part && part !== '.') parts.push(part);
	}
	return parts.join('/') || '/';
}

export function readTheme(themeSource: string, tailwindTheme: string, files: SourceFiles = {}, entry = '/theme.css') {
	const warnings = new Set<string>();
	const variables: Record<string, string> = {};
	const userVariables: Record<string, string> = {};
	const typographySources = new Map<string, { property: string; source: string }[]>();
	let usesTailwind = false;
	const parse = (source: string, path: string): Root | undefined => {
		try { return postcss.parse(source, { from: path }); }
		catch (error) { warnings.add(`Could not parse ${path}: ${error instanceof Error ? error.message : String(error)}`); return undefined; }
	};
	const defaults = parse(tailwindTheme, 'tailwindcss/theme.css');
	const addDefaults = () => {
		defaults?.walkDecls((decl) => {
			if (decl.prop.startsWith('--')) variables[decl.prop] = decl.value.trim();
		});
	};
	function process(nodes: ChildNode[], path: string, stack: string[]) {
		for (const node of nodes) {
			if (node.type === 'atrule') {
				if (node.name === 'import') {
					const parsed = valueParser(node.params).nodes.filter((item) => item.type !== 'space' && item.type !== 'comment');
					const first = parsed[0];
					const target = first?.type === 'string' ? first.value : first?.type === 'function' && first.value === 'url' ? valueParser.stringify(first.nodes).replace(/^['\"]|['\"]$/g, '') : undefined;
					if (target === 'tailwindcss') { usesTailwind = true; addDefaults(); continue; }
					if (!target || !target.startsWith('.') || parsed.length > 1) { warnings.add(`Unsupported import in ${path}: ${node.params}`); continue; }
					const resolved = importPath(path, target);
					if (stack.includes(resolved)) { warnings.add(`Circular import: ${[...stack, resolved].join(' → ')}`); continue; }
					if (!(resolved in files)) { warnings.add(`Could not resolve import ${target} from ${path}`); continue; }
					const imported = parse(files[resolved], resolved);
					if (imported) process(imported.nodes, resolved, [...stack, resolved]);
				} else if (node.name === 'theme' && node.nodes) {
					for (const decl of node.nodes) if (decl.type === 'decl' && decl.prop.startsWith('--')) {
						variables[decl.prop] = decl.value.trim(); userVariables[decl.prop] = decl.value.trim();
					}
				} else if (node.name === 'layer' && node.nodes) process(node.nodes, path, stack);
				else if (node.nodes && ['media', 'supports', 'container'].includes(node.name)) warnings.add(`Conditional @${node.name} rules in ${path} are not included.`);
			} else if (node.type === 'rule') {
				if (node.selector.trim() === ':root') {
					for (const decl of node.nodes) if (decl.type === 'decl' && decl.prop.startsWith('--')) {
						variables[decl.prop] = decl.value.trim(); userVariables[decl.prop] = decl.value.trim();
					}
				}
				for (const selector of node.selectors) {
					const match = selector.trim().match(/^\.([\w-]+)$/);
					if (!match) continue;
					const properties = node.nodes.filter((decl) => decl.type === 'decl' && typographyProperties.has(decl.prop))
						.map((decl) => ({ property: decl.prop, source: decl.value.trim() }));
					if (properties.length) typographySources.set(match[1], [...(typographySources.get(match[1]) ?? []), ...properties]);
				}
			}
		}
	}
	const root = parse(themeSource, entry);
	if (root) process(root.nodes, entry, [entry]);

	function resolveValue(value: string, stack: string[] = []): string {
		const parsed = valueParser(value);
		parsed.walk((node) => {
			if (node.type !== 'function' || node.value !== 'var') return;
			const comma = node.nodes.findIndex((part) => part.type === 'div' && part.value === ',');
			const name = valueParser.stringify(comma < 0 ? node.nodes : node.nodes.slice(0, comma)).trim();
			const fallback = comma < 0 ? undefined : valueParser.stringify(node.nodes.slice(comma + 1)).trim();
			const isCycle = stack.includes(name);
			if (isCycle) warnings.add(`Circular variable reference: ${[...stack, name].join(' → ')}`);
			if (!isCycle && variables[name] !== undefined) {
				const result = resolveValue(variables[name], [...stack, name]);
				if (!result.includes('var(') || fallback === undefined) { node.type = 'word'; node.value = result; return false; }
			}
			if (fallback !== undefined) { node.type = 'word'; node.value = resolveValue(fallback, stack); return false; }
			if (!isCycle && variables[name] === undefined) warnings.add(`Unresolved variable: ${name}`);
			return false;
		});
		return parsed.toString();
	}
	const rolePattern = /^(page|surface|fill|content|line)-/;
	const names = Object.keys(userVariables).filter((name) => name.startsWith('--color-')).map((name) => name.slice(8));
	function primitive(name: string): string {
		const seen = new Set<string>();
		while (!seen.has(name)) {
			seen.add(name);
			const match = variables[`--color-${name}`]?.match(/^var\(\s*--color-([\w-]+)\s*\)$/);
			if (!match || variables[`--color-${match[1]}`] === undefined) break;
			name = match[1];
		}
		return name;
	}
	function swatch(name: string) {
		const aliases = names.filter((key) => !rolePattern.test(key) && key !== name && primitive(key) === name);
		const roles = names.filter((key) => rolePattern.test(key) && primitive(key) === name);
		return { name, aliases, roles, value: resolveValue(variables[`--color-${name}`] ?? '') };
	}
	const primitiveNames = new Set(names.map(primitive));
	if (usesTailwind) { primitiveNames.add('white'); primitiveNames.add('black'); }
	const groupsByScale = new Map<string, string[]>();
	for (const name of primitiveNames) {
		const match = name.match(/^(.*)-(50|[1-9]00|950)$/);
		const group = match ? match[1] : 'Base';
		groupsByScale.set(group, [...(groupsByScale.get(group) ?? []), name]);
	}
	const groups = [...groupsByScale.entries()].map(([name, colors]) => ({ name, colors: colors.sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).map(swatch) }));
	const typography = [...typographySources].map(([name, properties]) => ({
		name, properties: properties.map(({ property, source }): TypographyProperty => ({ property, source, value: resolveValue(source) })),
	})).filter(({ properties }) => properties.some(({ property }) => property === 'font-size'));
	const tokens = (prefix: string) => Object.entries(variables).filter(([name]) => name.startsWith(prefix)).map(([name, value]) => ({ name, value: resolveValue(value) }));
	const spacingUnit = variables['--spacing'];
	// The preview uses the requested finite selection of Tailwind spacing steps.
	const defaultSteps = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80, 96];
	const spacingScale = usesTailwind && spacingUnit ? defaultSteps.map((step) => ({ name: `spacing-${step}`, value: `calc(${resolveValue(spacingUnit)} * ${step})` })) : [];
	const spacing = usesTailwind && spacingUnit ? [...tokens('--spacing-'), ...spacingScale] : tokens('--spacing');
	const radii = [
		...(usesTailwind ? [{ name: 'rounded-none', value: '0px' }, { name: 'rounded-full', value: 'calc(infinity * 1px)' }] : []),
		...(variables['--radius'] ? [{ name: '--radius', value: resolveValue(variables['--radius']) }] : []),
		...tokens('--radius-'),
	];
	const effectTypes = ['--shadow', '--inset-shadow', '--drop-shadow', '--text-shadow', '--blur'];
	const effectGroups = effectTypes.map((prefix) => Object.entries(variables)
		.filter(([name]) => name === prefix || (name.startsWith(`${prefix}-`) && !(prefix === '--shadow' && name === '--shadow-inner')) || (prefix === '--inset-shadow' && name === '--shadow-inner'))
		.map(([name, value]) => ({ name, value: resolveValue(value) })))
		.filter((group) => group.length > 0);
	return { groups, typography, spacing, radii, effectGroups, warnings: [...warnings] };
}
