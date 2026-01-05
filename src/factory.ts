import "reflect-metadata";
import { Config } from "./config";
import express, { RequestHandler } from "express";
import { Express } from "express";
import { Path } from "./tools";
import { Container, globalContainer } from "./container";
import { ExpressAdapter } from "./express-adapter";
import http from "http";

export class Factory {
	private container: Container;
	private adapter: ExpressAdapter;
	server: Express;

	private rootPath: string = "/api";
	private debug: boolean = true;

	constructor(container: Container = globalContainer) {
		this.server = express();
		this.container = container;
		this.adapter = new ExpressAdapter(this.server, this.container);
	}

	/**
	 * @description Initialize the application, middlewires, and scan modules for route registration
	 * @param routerCls The top-level router class (decorated with @RouterModules)
	 * @param middlewares Optional list of Express middlewares
	 * @param callback Optional callback function to access the Express instance before route registration
	 * @returns The Factory instance for chaining
	 */
	public async create(routerCls: any, middlewares: RequestHandler[] = [], callback?: (server: Express) => void) {
		console.log("The service is initial...");

		// middleware init
		middlewares.forEach((middleware) => {
			this.server.use(middleware);
		});

		// callback init
		if (callback) callback(this.server);

		// Core: Use Container to complete unified scanning
		const rootModules = this.container.loadRouter(routerCls);
		if (!rootModules) return this;

		this.setDebug(rootModules.debug);
		this.adapter.setDebug(rootModules.debug);

		if (rootModules.rootPath) {
			this.setGlobalPrefix(rootModules.rootPath);
		}

		// Automatically register routes for all controllers scanned in the container
		this.container.controllers.forEach((controller) => {
			this.adapter.registerController(controller, this.rootPath);
		});

		return this;
	}

	/**
	 * @description Set the global prefix for all routes
	 * @param path The prefix path
	 */
	private setGlobalPrefix(path: string) {
		this.rootPath = Path(path);
	}

	/**
	 * @description Enable or disable debug mode
	 * @param debug Boolean flag
	 */
	private setDebug(debug: boolean) {
		this.debug = debug;
	}

	/**
	 * @description Internal logging method
	 * @param message The log message
	 * @param optionalParams Additional parameters to log
	 */
	private log(message?: any, ...optionalParams: any[]) {
		if (this.debug) {
			console.log(message, ...optionalParams);
		}
	}

	/**
	 * @description Start the HTTP server and listen for connections
	 * @param port The port number to listen on (defaults to Config.port)
	 * @param hostname The hostname to listen on (defaults to Config.hostname)
	 * @param listeningListener Optional callback when the server starts listening
	 * @returns The Node.js http.Server instance
	 */
	listen(port: number, hostname: string, listeningListener?: () => void): http.Server;
	listen(port: number, hostname: string): http.Server;
	listen(port: number, listeningListener?: () => void): http.Server;
	listen(port: number): http.Server;
	listen(listeningListener?: () => void): http.Server;
	public listen(
		port: number | (() => void) = Config.port,
		hostname: string | (() => void) = Config.hostname,
		listeningListener?: () => void
	): http.Server {
		if (typeof port === "function") {
			listeningListener = port;
			port = Config.port;
		}
		if (typeof hostname === "function") {
			listeningListener = hostname;
			hostname = Config.hostname;
		}
		return this.server.listen(port as number, hostname as string, listeningListener || undefined);
	}
}

export const FactoryInstance = new Factory();
