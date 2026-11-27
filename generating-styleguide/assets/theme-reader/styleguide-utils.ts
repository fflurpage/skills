export const firstFont = (value: string) => value.split(',')[0].trim().replace(/^[\"']|[\"']$/g, '');
export const copyValue = (value: string) => value.replace(/calc\(\s*(-?[\d.]+)(rem|px|em|%)?\s*([*\/+-])\s*(-?[\d.]+)(rem|px|em|%)?\s*\)/g, (match, left, leftUnit = '', operator, right, rightUnit = '') => {
	if ((operator === '*' && leftUnit && rightUnit) || (operator === '/' && (rightUnit || Number(right) === 0)) || ((operator === '+' || operator === '-') && leftUnit !== rightUnit)) return match;
	const a = Number(left), b = Number(right);
	const result = operator === '*' ? a * b : operator === '/' ? a / b : operator === '+' ? a + b : a - b;
	return `${Number(result.toFixed(4))}${leftUnit || rightUnit}`;
});
export const typographyStyle = (properties: { property: string; value: string }[]) =>
	properties.map(({ property, value }) => `${property}: ${value}`).join('; ');

export function lengthToPixels(value: string, rootSize: number): number | undefined {
	const match = value.match(/^(-?(?:\d+\.?\d*|\.\d+))(rem|px)$/);
	if (!match || !Number.isFinite(rootSize) || rootSize <= 0) return undefined;
	return Number(match[1]) * (match[2] === 'rem' ? rootSize : 1);
}
