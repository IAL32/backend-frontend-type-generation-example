import { defineConfig } from "orval";

export default defineConfig({
	// HTTP client generation
	backend: {
		input: {
			target: "../backend/openapi.yaml",
		},
		output: {
			mode: "tags-split",
			client: "react-query",
			target: "src/api/endpoints",
			schemas: "src/api/models",
			mock: false,
			baseUrl: 'http://localhost:8000'
		},
	},
	// Zod schema generation
	backendZod: {
		input: {
			target: "../backend/openapi.yaml",
		},
		output: {
			mode: "tags-split",
			client: "zod",
			target: "src/api/endpoints",
			fileExtension: ".zod.ts",
			baseUrl: 'http://localhost:8000'
		},
	},
});
