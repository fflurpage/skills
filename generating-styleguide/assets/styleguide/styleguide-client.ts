import { lengthToPixels } from '../theme-reader/styleguide-utils';

const semanticTooltip = document.querySelector<HTMLElement>('[data-semantic-tooltip]');

function positionTooltip(tooltip: HTMLElement, target: HTMLElement) {
	const box = target.getBoundingClientRect();
	const tip = tooltip.getBoundingClientRect();
	tooltip.style.left = `${Math.max(8, Math.min(box.left, window.innerWidth - tip.width - 8))}px`;
	tooltip.style.top = `${box.top >= tip.height + 8 ? box.top - tip.height - 8 : Math.min(box.bottom + 8, window.innerHeight - tip.height - 8)}px`;
}

document.querySelectorAll<HTMLElement>('[data-color-roles]').forEach((swatch) => {
	const show = () => {
		if (!semanticTooltip || swatch.querySelector('[data-copy-color]:hover') || !document.querySelector<HTMLElement>('[data-copy-tooltip]')?.hidden) return;
		const value = swatch.dataset.colorValue ?? '';
		semanticTooltip.textContent = [
			`Primitive: ${swatch.dataset.colorName}`,
			`Alias: ${swatch.dataset.colorAliases || 'none'}`,
		...(swatch.dataset.colorRoles ? [`Application: ${swatch.dataset.colorRoles}`] : []),
			`Value: ${value || 'Unavailable'}`,
		].join('\n');
		semanticTooltip.hidden = false;
		positionTooltip(semanticTooltip, swatch);
	};
	const hide = () => { if (semanticTooltip) semanticTooltip.hidden = true; };
	const copyButton = swatch.querySelector<HTMLElement>('[data-copy-color]');
	copyButton?.addEventListener('mouseenter', hide);
	copyButton?.addEventListener('mouseleave', (event) => {
		if (swatch.contains(event.relatedTarget as Node | null)) show();
	});
	swatch.addEventListener('mouseenter', show);
	swatch.addEventListener('mouseleave', hide);
	swatch.addEventListener('focusin', show);
	swatch.addEventListener('focusout', (event) => { if (!swatch.contains(event.relatedTarget as Node | null)) hide(); });
});
// Convert exact rem and px values using the current root font size.
document.querySelectorAll<HTMLElement>('[data-spacing-name]').forEach((item) => {
	const show = () => {
		if (!semanticTooltip) return;
		const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
		const resolved = item.dataset.spacingResolved ?? '';
		let pixels = lengthToPixels(resolved, rootSize);
		if (pixels === undefined) {
			const measure = document.createElement('div');
			measure.style.cssText = `position:fixed;visibility:hidden;width:${item.dataset.spacingValue};`;
			document.body.appendChild(measure);
			pixels = parseFloat(getComputedStyle(measure).width);
			measure.remove();
		}
		const format = (number: number) => Number(number.toFixed(3));
		semanticTooltip.textContent = `Size: ${format(pixels / rootSize)}rem / ${format(pixels)}px`;
		semanticTooltip.hidden = false;
		positionTooltip(semanticTooltip, item);
	};
	const hide = () => { if (semanticTooltip) semanticTooltip.hidden = true; };
	item.addEventListener('mouseenter', show);
	item.addEventListener('mouseleave', hide);
	item.addEventListener('focus', show);
	item.addEventListener('blur', hide);
});
const tooltip = document.querySelector<HTMLElement>('[data-copy-tooltip]');
let tooltipTimer: ReturnType<typeof setTimeout>;
document.querySelectorAll<HTMLButtonElement>('[data-copy-color]').forEach((button) => {
	button.addEventListener('click', async () => {
		if (!tooltip) return;
		if (semanticTooltip) semanticTooltip.hidden = true;
		try {
			await navigator.clipboard.writeText(button.dataset.copyValue ?? button.textContent?.trim() ?? '');
			tooltip.textContent = 'Copied to clipboard';
		} catch {
			tooltip.textContent = 'Could not copy';
		}
		const bounds = button.getBoundingClientRect();
		tooltip.style.left = `${Math.min(Math.max(bounds.left, 8), window.innerWidth - 160)}px`;
		tooltip.style.top = `${Math.max(bounds.top - 34, 8)}px`;
		tooltip.hidden = false;
		clearTimeout(tooltipTimer);
		tooltipTimer = setTimeout(() => { tooltip.hidden = true; }, 2000);
	});
});
