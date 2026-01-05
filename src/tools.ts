/**
 * @description Validates and formats a path name
 * @param name The path name to format
 * @returns The formatted path starting with a slash
 * @throws Error if the path name contains special characters
 */
export const Path = (name: string) => {
	const isSymbol = hasSpecialChar(name);

	if (isSymbol) throw new Error(`Path name contains special characters! ${name}`);
	return `/${name}`;
};
/**
 * @description Checks if a string contains any character that is not a letter, number, or space
 * @param input The string to check
 * @returns boolean indicating if special characters were found
 */
export function hasSpecialChar(input: string): boolean {
	const regex = /[^a-zA-Z0-9 ]/;
	return regex.test(input);
}
