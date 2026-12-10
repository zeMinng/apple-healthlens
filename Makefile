.DEFAULT_GOAL := help

WEB_DIR   := app
CARGO_DIR := parser
WASM_OUT  := ../app/src/worker/wasm

.PHONY: help setup dev build lint wasm wasm-release watch test clean

help: ## 列出所有命令
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'

setup: ## 安装前端依赖（首次或 lock 变更后）
	cd $(WEB_DIR) && npm ci

dev: ## 启动前端开发服务器（使用仓库内已有的 wasm 产物）
	cd $(WEB_DIR) && npm run dev

build: ## 生产构建前端（使用仓库内已有的 wasm 产物）
	cd $(WEB_DIR) && npm run build

lint: ## 前端 ESLint
	cd $(WEB_DIR) && npm run lint

wasm: ## 重新编译 wasm（dev 模式，需已安装 rust + wasm-pack）
	cd $(CARGO_DIR) && wasm-pack build --target web --dev --out-dir $(WASM_OUT)

wasm-release: ## 重新编译 wasm（release 优化，需已安装 rust + wasm-pack）
	cd $(CARGO_DIR) && wasm-pack build --target web --release --out-dir $(WASM_OUT)

watch: ## 监听 Rust 改动并自动重编 wasm（需 cargo-watch）
	cd $(CARGO_DIR) && cargo watch -s "wasm-pack build --target web --dev --out-dir $(WASM_OUT)"

test: ## 运行 Rust 单测（需已安装 rust）
	cd $(CARGO_DIR) && cargo test

clean: ## 清理构建产物
	rm -rf $(WEB_DIR)/dist $(CARGO_DIR)/target
