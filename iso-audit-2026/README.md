# 应知应会加密汇总页

静态页面，无后端、无外部字体或 CDN 依赖。所有题目、答案、目录、导图与中文标题均以 `PBKDF2-HMAC-SHA256 (310,000 次) + AES-256-GCM` 加密存放在 `assets/content.bin`。

- 本目录**不**加入 Demo Hub 导航，仅通过直链访问：`https://yuanmenghe.github.io/Demo/iso-audit-2026/`。
- 本 `README.md` 仅供仓库维护使用，GitHub Actions 组装站点时会移除，不会发布上线。
- 仓库内不保存任何明文业务内容或访问口令；访问者输入的口令、已掌握勾选、个人备注、主题与字号仅留在各自浏览器的 `localStorage` 中。
- 安全边界：GitHub Pages 为公开静态托管，密文包 `assets/content.bin` 本身可被读取，但未持有口令无法解密内容。
