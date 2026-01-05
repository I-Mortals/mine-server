import { Express } from "express";
import multer from "multer";
import { Container } from "./container";
import { Controller_Metadata, Method_Metadata, Methods, Path_Metadata, Upload_Metadata } from "./decorator";
import { isConstructor, isFunction } from "./utlis";

export class ExpressAdapter {
	private debug: boolean = false;

	constructor(private app: Express, private container: Container) {}

	public setDebug(debug: boolean) {
		this.debug = debug;
	}

	private log(message?: any, ...optionalParams: any[]) {
		if (this.debug) {
			console.log(`[ExpressAdapter]: ${message}`, ...optionalParams);
		}
	}

	/**
	 * @description Register a controller and its routes to the Express application
	 * @param controllerCls The controller class decorated with @Controller
	 * @param rootPath The global API prefix (e.g., "/api")
	 */
	public registerController(controllerCls: any, rootPath: string) {
		const routeName: string = Reflect.getMetadata(Controller_Metadata, controllerCls);
		if (!routeName) return;

		const instance = this.container.get(controllerCls);
		const prototype = Object.getPrototypeOf(instance);
		const methodsNames = Object.getOwnPropertyNames(prototype).filter(
			(item) => !isConstructor(item, prototype) && isFunction(item, prototype)
		);

		methodsNames.forEach((methodName) => {
			const fn = instance[methodName];
			const method: string = Reflect.getMetadata(Method_Metadata, instance, methodName);
			const path: string = Reflect.getMetadata(Path_Metadata, instance, methodName);

			if (method) {
				const apiPath =
					rootPath +
					routeName.replace(/^\/\//, "/").replace(/^([^/])/, "/$1") +
					path.replace(/^\/\//, "/").replace(/^([^/])/, "/$1");

				const normalizedPath = apiPath.replace(/\/+/g, "/");

				this.log(`Registering route: [${controllerCls.name}] [${method}] ${normalizedPath}`);

				// Bind routes
				if (method === Methods.Upload) {
					const uploadOp: multer.Options = Reflect.getMetadata(Upload_Metadata, instance, methodName);
					const upload = multer(uploadOp);
					this.app.post(normalizedPath, upload.single("file"), fn.bind(instance));
				} else {
					const httpMethod = method.toLowerCase() as keyof Express;
					if (typeof this.app[httpMethod] === "function") {
						(this.app[httpMethod] as any)(normalizedPath, fn.bind(instance));
					}
				}
			}
		});
	}
}
