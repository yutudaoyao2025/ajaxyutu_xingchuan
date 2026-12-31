# 圣诞节网页发布

网页、相册、信件和两版视频只发布密文。公开目录另有密码页、解锁脚本、样式和两张无人物的雪山背景。不要向仓库提交明文构建结果、离线版或密码。

## 更新内容或更换密码

1. 在本机独立礼物项目执行 `npm run verify`，保留 `dist/christmas` 在站点仓库以外。片头播放器需要支持 `film.loadSource` 异步取片。
2. 在博客根目录使用 PowerShell 7 运行下方命令。密码从隐藏输入框读取，经标准输入交给本机 Node 进程。不要将密码写进命令行、环境变量或站点配置。
3. 执行 `npm run typecheck` 和 `npm run build`。用本机预览测试输错、解锁、重播、相册和刷新。内容或密码有变化时，三个密文文件需一起发布。

```powershell
$source = Read-Host '本机 dist/christmas 完整路径'
$secret = Read-Host '输入新密码' -AsSecureString
try {
  [System.Net.NetworkCredential]::new('', $secret).Password | node scripts/seal-christmas.mjs $source
} finally {
  $secret.Dispose()
}
```

## 保护范围

浏览器用 Web Crypto 在本地派生不可导出的 AES-GCM 密钥。每次生成都会重新取随机盐，每个文件使用独立随机 IV，认证附加数据绑定文件用途。浏览器不把密码放入查询参数、本地存储或 Cookie。页面不依赖密码服务，无法限制离线尝试次数。建议用独立的长随机口令，分开分享网址和口令。

更换密码只能保护新发布的密文。旧部署、私有仓库历史、已下载副本和本地离线版需分别管理。回滚时不要恢复曾经公开的明文页面。
