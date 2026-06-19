# GitHub Pages 部署说明

## 最简单部署

1. 打开 GitHub，新建仓库。
2. 上传本压缩包解压后的全部文件，不要只上传 zip。
3. 进入 `Settings → Pages`。
4. 在 `Build and deployment` 中选择：
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/root`
5. 保存后等待 GitHub 生成链接。

## 常见问题

### 看不到网站链接
先确认仓库里根目录有 `index.html`，不是套了一层文件夹。

### 打开是 404
通常是 Pages 没启用、分支选错、或者文件上传到了子文件夹。

### 样式丢失
确认 `assets/styles.css` 路径存在，且大小写一致。

### 数据没有更新
浏览器可能缓存。按 `Ctrl + F5` 强制刷新。
