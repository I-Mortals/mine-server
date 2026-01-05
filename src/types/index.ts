/**
 * @description Generic type for an injectable provider or token
 */
export type Provider<T = any> = any;

/**
 * @description Generic type for a class constructor
 */
export type Constructor<T = any> = new (...args: any[]) => T;

/**
 * @description Metadata for a module definition
 */
export interface ModuleMetadata {
	/** @description The controller class associated with this module */
	controller: Provider;
	/** @description Optional array of provider classes associated with this module */
	providers?: Array<Provider>;
}

/** @description Options for injectable classes */
export interface InjectableOptions {}

/**
 * @description Wrapper for forward references to resolve circular dependencies
 */
export interface ForwardReference<T = any> {
	forwardRef: T;
}

/**
 * @description Metadata for the top-level router configuration
 */
export interface InjectRouter {
	/** @description Optional global API prefix */
	rootPath?: string;
	/** @description Flag to enable/disable debug logging */
	debug?: boolean;
	/** @description List of module classes to include in the application */
	nodes: Array<Provider>;
}
