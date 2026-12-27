<div align="center">

<p><a href="README.md">English</a> · <strong>简体中文</strong> · <a href="https://ornitorank.me/mcp-diet">在线分析器</a></p>

# mcp-diet

**查看你的 MCP 服务器在发送第一条提示前就消耗了多少 Token，并确定性压缩臃肿的工具 Schema（MIT，零依赖）。**

</div>

---

## 快速开始

```bash
git clone https://github.com/emirflux/mcp-diet.git
cd mcp-diet

node bin/mcp-diet.mjs scan --demo
node bin/mcp-diet.mjs scan ./my-mcp-tools.json
node bin/mcp-diet.mjs diet ./my-mcp-tools.json --out ./slim-tools.json
```

免安装浏览器版（100% 本地计算，不上传数据）：**https://ornitorank.me/mcp-diet**

## 许可证

[MIT License](LICENSE)
