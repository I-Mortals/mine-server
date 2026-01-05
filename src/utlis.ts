/**
 * @description Check if a property is specifically named "constructor"
 * @param item The property name to check
 * @param prototype The prototype object to check
 * @returns boolean
 */
export function isConstructor(item: string, prototype) {
	return item === "constructor" && typeof prototype[item] === "function";
}

/**
 * @description Check if a property is a function in the prototype
 * @param item The property name to check
 * @param prototype The prototype object to check
 * @returns boolean
 */
export function isFunction(item: string, prototype) {
	return typeof prototype[item] === "function";
}

/**
 * @description Thoroughly check if a value is a class constructor
 * @param target The value to check
 * @returns boolean
 */
export function isTargetConstructor(target: any): target is new (...args: any[]) => any {
	return typeof target === "function" && !!target.prototype && target.prototype.constructor === target;
}
