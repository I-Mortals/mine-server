import { RouterModules } from "../decorator";
import { UserModule } from "./user/userModule";
import AppModules from "./app/appModule";

@RouterModules({
	debug: true,
	nodes: [AppModules, UserModule],
})
export default class AppRouter {}
