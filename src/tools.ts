// path
export const Path = (name: string) => {
	const isSymbol = hasSpecialChar(name);

	if (isSymbol) throw new Error(`路径名称存在特殊符号！${name}`);
	return `/${name}`;
};
//A regular expression matches any character that is not a letter, number, or space
export function hasSpecialChar(input: string): boolean {
	const regex = /[^a-zA-Z0-9 ]/;
	return regex.test(input);
}
