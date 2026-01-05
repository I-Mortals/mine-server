import { Constructor, ForwardReference, InjectableOptions, InjectRouter, ModuleMetadata, Provider } from "./types";
import "reflect-metadata";
import multer, { Multer } from "multer";

export const Service_Metadata = "Service";
export const Controller_Metadata = "Controller";
export const Modules_Metadata = "Modules";
export const Method_Metadata = "Method";
export const Path_Metadata = "Path";
export const Upload_Metadata = "Upload";
export const Router_Metadata = "Router";

export const Methods = {
	Get: "GET",
	Post: "POST",
	Upload: "POST",
	Delete: "DELETE",
	Put: "Put",
};

/**
 * @description Internal helper for creating HTTP method decorators
 * @param method HTTP method string
 * @returns A method decorator factory
 */
const MappingMethod =
	(method: string) =>
	(path: string): MethodDecorator => {
		return (target, key: string, desc: PropertyDescriptor) => {
			Reflect.defineMetadata(Method_Metadata, method, target, key);
			Reflect.defineMetadata(Path_Metadata, path, target, key);
		};
	};

/**
 * @description Decorator for handling file uploads
 * @param path Route path for the upload
 * @param multerOptions Options for multer configuration
 * @returns A method decorator
 */
export function Upload(path: string, multerOptions: multer.Options): MethodDecorator {
	return (target, key: string, desc: PropertyDescriptor) => {
		Reflect.defineMetadata(Method_Metadata, Methods.Upload, target, key);
		Reflect.defineMetadata(Path_Metadata, path, target, key);
		Reflect.defineMetadata(Upload_Metadata, multerOptions, target, key);
	};
}

/** @description Decorator for GET requests */
export const Get = MappingMethod(Methods.Get);
/** @description Decorator for POST requests */
export const Post = MappingMethod(Methods.Post);
/** @description Decorator for DELETE requests */
export const Delete = MappingMethod(Methods.Delete);
/** @description Decorator for PUT requests */
export const Put = MappingMethod(Methods.Put);

/**
 * @description Decorator for extracting request body
 * @returns A method decorator
 */
export function Body(): MethodDecorator {
	return (target, key: string, desc: PropertyDescriptor) => {};
}

/**
 * @description Decorator for defining a module with its providers and controller
 * @param metadata Module metadata containing controller and providers
 * @returns A class decorator
 */
export function Modules(metadata: ModuleMetadata): ClassDecorator {
	return function (target) {
		Reflect.defineMetadata(Modules_Metadata, metadata, target);
	};
}

/**
 * @description Decorator for defining a controller with a prefix
 * @param prefix Optional route prefix (defaults to class name)
 * @returns A class decorator
 */
export function Controller(prefix?: string): ClassDecorator {
	return function (target: any) {
		Reflect.defineMetadata(Controller_Metadata, prefix || target.name, target);
	};
}

/**
 * @description Decorator to mark a class as injectable
 * @param options Optional injectable configuration
 * @returns A class decorator
 */
export function Injectable(options?: InjectableOptions): ClassDecorator {
	return function (target) {
		Reflect.defineMetadata(Controller_Metadata, options, target);
	};
}

/**
 * @description Helper for resolving circular dependencies
 * @param fn A function that returns the provider
 * @returns A forward reference object
 */
export const forwardRef = (fn: Provider): ForwardReference<Provider> => ({
	forwardRef: fn,
});

/**
 * @description Decorator for defining the top-level router configuration
 * @param options Router options including root path and modules
 * @returns A class decorator
 */
export function RouterModules(options: InjectRouter): ClassDecorator {
	return function (target) {
		Reflect.defineMetadata(Router_Metadata, options, target);
	};
}
