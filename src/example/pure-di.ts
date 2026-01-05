import "reflect-metadata";
import { globalContainer } from "../container";
import { Controller, Modules, RouterModules } from "../decorator";
import { Injectable } from "../index";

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

@Modules({
	controller: UserController,
	providers: [LoggerService, UserService],
})
class UserModule {
	// This is not necessary, in order to enable type inference for getModule in programming work
	controller: UserController;
	providers: {
		LoggerService: LoggerService;
		UserService: UserService;
	};
}

@RouterModules({
	debug: false,
	nodes: [UserModule],
})
class AppRouter {}

(async () => {
	globalContainer.loadRouter(AppRouter);

	// You can use getModules to retrieve all instances at once.
	const allModules = globalContainer.getModules();
	console.log("All loaded module instances:", allModules.controllers);

	const logger = globalContainer.get(LoggerService);
	logger.log("Hello World");

	// You can directly get a Controller or Service from the container
	const userCtrl = globalContainer.get(UserController);
	console.log("Execute controller logic:", userCtrl.handle());

	const userModule = globalContainer.getModule(UserModule);
	if (userModule) {
		console.log("UserService:", userModule.providers.UserService.getUser());
	}
})();
