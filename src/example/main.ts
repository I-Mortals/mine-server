import express from "express";
import { FactoryInstance } from "../index";
import responseHeader from "./Header/header";
import AppRouter from "./router";

const port = 3081;

async function Applition() {
	const middlewares = [express.json(), responseHeader];
	const app = await FactoryInstance.create(AppRouter, middlewares);
	const server = app.listen(port, () => {
		console.log(`http://127.0.0.1:${port}`);
	});

	process.on("SIGINT", () => {
		server.close(() => {
			console.log("Server closed");
			process.exit(0);
		});
	});
}

Applition();
