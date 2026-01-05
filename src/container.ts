import "reflect-metadata";
import { Constructor, InjectRouter, ModuleMetadata } from "./types";
import { isTargetConstructor } from "./utlis";
import { Modules_Metadata, Router_Metadata } from "./decorator";

export class Container {
	private services = new Map<string, any>();
	private providers = new Set<any>();
	private instances = new Map<any, any>();
	public controllers = new Set<any>();
	private debug: boolean = false;

	/**
	 * @description Internal logging method that only outputs if debug mode is enabled
	 * @param message The log message
	 * @param args Additional arguments to log
	 */
	private log(message: string, ...args: any[]) {
		if (this.debug) {
			console.log(`[Container]: ${message}`, ...args);
		}
	}

	/**
	 * @description Load router configuration (top-level aggregation)
	 * @param routerCls The router class decorated with @RouterModules
	 * @returns The injected router metadata
	 */
	public loadRouter(routerCls: any): InjectRouter {
		const routerMetadata: InjectRouter = Reflect.getMetadata(Router_Metadata, routerCls);
		if (!routerMetadata) return null;

		this.debug = !!routerMetadata.debug;

		routerMetadata.nodes.forEach((node) => {
			this.loadModule(node);
		});

		this.log("Router:", routerMetadata);

		return routerMetadata;
	}

	/**
	 * @description Load a single module and its providers/controllers
	 * @param moduleCls The module class decorated with @Modules
	 */
	public loadModule(moduleCls: any) {
		const moduleMetadata: ModuleMetadata = Reflect.getMetadata(Modules_Metadata, moduleCls);
		if (!moduleMetadata) return;

		// 注册所有 Providers
		if (moduleMetadata.providers) {
			moduleMetadata.providers.forEach((provider) => {
				this.register(provider);
				this.providers.add(provider);
			});
		}

		// 注册并记录 Controller
		if (moduleMetadata.controller) {
			this.register(moduleMetadata.controller);
			this.controllers.add(moduleMetadata.controller);
		}

		this.log("Module:", moduleMetadata);
	}

	/**
	 * @description Get all loaded model instances (controllers and providers)
	 * @returns Object containing arrays of controller and provider instances
	 */
	public getModules() {
		const result = {
			controllers: [] as any[],
			providers: [] as any[],
		};

		this.controllers.forEach((ctrl) => {
			result.controllers.push(this.get(ctrl));
		});

		this.providers.forEach((prov) => {
			result.providers.push(this.get(prov));
		});

		return result;
	}

	/**
	 * @description Get a single module instance, return structured controllers and providers (indexed by class name)
	 * @param moduleCls The module constructor
	 * @returns An object conforming to the module's structure
	 */
	public getModule<T>(moduleCls: Constructor<T>): T {
		const moduleMetadata: ModuleMetadata = Reflect.getMetadata(Modules_Metadata, moduleCls);
		if (!moduleMetadata) return null as any;
		const providers: Record<string, any> = {};
		if (moduleMetadata.providers) {
			moduleMetadata.providers.forEach((prov) => {
				if (isTargetConstructor(prov)) {
					providers[prov.name] = this.get(prov);
				}
			});
		}

		return {
			controller: moduleMetadata.controller ? this.get(moduleMetadata.controller) : null,
			providers: providers,
		} as any as T;
	}

	/**
	 * @description Register a provider class into the container's service map
	 * @param provider The provider class to register
	 */
	public register(provider: any) {
		if (isTargetConstructor(provider)) {
			this.services.set(provider.name, provider);
		}
	}

	/**
	 * @description Get an instance of a class (singleton)
	 * @param target The class constructor to instantiate or retrieve
	 * @returns The instance of the class
	 */
	public get<T>(target: Constructor<T>): T {
		if (this.instances.has(target)) {
			return this.instances.get(target);
		}

		const instance = this.resolve(target);
		this.instances.set(target, instance);
		return instance;
	}

	/**
	 * @description Recursively resolve dependencies and instantiate a class using reflection
	 * @param target The class constructor
	 * @returns The newly created instance with injected dependencies
	 */
	public resolve<T>(target: Constructor<T>): T {
		const paramTypes: any[] = Reflect.getMetadata("design:paramtypes", target) || [];
		const injections = paramTypes.map((paramType) => {
			if (isTargetConstructor(paramType)) {
				return this.get(paramType);
			}
			return undefined;
		});

		return new target(...injections);
	}

	/**
	 * @description Manually set or override an instance in the container
	 * @param target The class/token
	 * @param instance The instance to store
	 */
	public setInstance(target: any, instance: any) {
		this.instances.set(target, instance);
	}
}

export const globalContainer = new Container();
