
<p align="center">
    <img src="https://img.shields.io/badge/MineServer-package?style=flat-square&link=MineServer"
        height="130">
</p>
<p align="center">
    <a href="https://npm-stat.com/charts.html?package=mine-server" alt="Contributors">
        <img src="https://img.shields.io/npm/dy/mine-server?logo=npm" /></a>
</p>

> MineServer is a lightweight Node.js web application framework with a powerful, reflection-based Dependency Injection (DI) system.

## 🚀 Key Features

- **Decoupled Architecture**: Core logic is independent of the transport layer. Use it as a pure DI container or with the Express adapter.
- **Auto-Scanning**: Metadata-driven module system (`@Modules`, `@RouterModules`) for automatic dependency resolution.
- **Type-Safe Retrieval**: Access module instances with full TypeScript intellisense using `getModule`.
- **Express Integrated**: Built-in support for Express routing, request body parsing, and file uploads via decorators.
- **Modern Standards**: Fully localized in English and documented with standardized JSDoc.

## 📦 Install

```bash
npm install mine-server
```

## 🛠 Quick Start (HTTP Mode)

Define your services and controllers using decorators:

```typescript
import { Controller, Get, Modules, FactoryInstance, RouterModules, Injectable } from "mine-server";
import express, { Request, Response } from "express";

@Injectable()
class AppService {
	getData() {
		return "Hello from DI!";
	}
}

@Controller("app")
class AppController {
	constructor(private appService: AppService) {}

	@Get("hello")
	hello(req: Request, res: Response) {
		res.send(this.appService.getData());
	}
}

@Modules({
	controller: AppController,
	providers: [AppService],
})
class AppModule {}

@RouterModules({
	rootPath: "apis",
	nodes: [AppModule],
})
class AppRouter {}

// Start the server
(async () => {
	const app = await FactoryInstance.create(AppRouter, [express.json()]);
	app.listen(3000, () => console.log("Server running on port 3000"));
})();
```

## 🧩 Pure DI Mode

Use the container independently of any web server:

For more advanced usage, please refer to [examples](https://github.com/I-Mortals/mine-server/tree/main/src/example/pure-di.ts)

```typescript
import { globalContainer, Injectable } from "mine-server";

@Injectable()
class LoggerService {
	log(message: string) {
		console.log(`[Logger]: ${message}`);
	}
}
@Injectable()
class UserService {
	constructor(private logger: LoggerService) {}
	getUser() {
		this.logger.log("Fetching user...");
		return { id: 1, name: "Antigravity" };
	}
}

@Controller()
class UserController {
	constructor(readonly userService: UserService, private logger: LoggerService) {}
	handle() {
		return this.userService.getUser();
	}
}

(async () => {
	// You can directly get a Controller or Service from the container
	const userCtrl = globalContainer.get(UserController);
	console.log("Execute controller logic:", userCtrl.handle());
})();
```

## 📖 Documentation & Examples

Explore more advanced usage, including file uploads and circular dependency resolution, in the [examples directory](https://github.com/I-Mortals/mine-server/tree/main/src/example).

