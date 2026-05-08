# 代码检查与构建自动化指南

## 自动启用

每次执行 `npm install` 后，Git hooks 会自动配置完成，无需手动操作。

首次安装依赖时，会看到类似以下输出：

```
========================================
  Setting up Git hooks...
========================================

Configuring Git to use custom hooks directory...

Enabled hooks:
  - pre-commit

========================================
  Git hooks configured successfully!
========================================
```

## 检查内容

提交代码时会自动执行以下检查：

### 1. 代码质量检查

| 检查项 | 说明 | 级别 |
|--------|------|------|
| console.log | 调试语句，应在提交前移除 | ❌ 错误 |
| console.info | 调试语句，应在提交前移除 | ❌ 错误 |
| debugger | 调试断点，应在提交前移除 | ❌ 错误 |
| alert() | 调试弹窗，应在提交前移除 | ❌ 错误 |
| 硬编码密码 | 敏感信息泄露风险 | ❌ 错误 |
| 硬编码 secret/token/api_key | 敏感信息泄露风险 | ❌ 错误 |
| TODO/FIXME/HACK/XXX | 待办标记，建议处理 | ⚠️ 警告 |
| 大文件(>1MB) | 不应提交大文件到仓库 | ❌ 错误 |

### 2. 构建验证

确保代码能够正常构建，避免提交破坏构建的代码。

### 重要说明：暂存区检查

**提交前检查只检查暂存区（staged）的内容**，不检查工作区。

这意味着：
- 如果您先 `git add` 了包含问题代码的文件，然后在工作区修改但未重新 `git add`，检查仍会检测到暂存区的问题代码
- 要修复问题，必须修复后重新 `git add`

示例场景：
```bash
# 1. 修改文件并添加到暂存区
git add src/main.js

# 2. 在工作区修复问题，但忘记重新 add
# 此时暂存区仍有问题代码

# 3. 提交时检查会失败（正确检测暂存区的问题）
git commit -m "test"
# ❌  [main.js] Found debug statement: console.log

# 4. 修复后必须重新 add
git add src/main.js
git commit -m "test"  # 现在可以提交
```

## 手动检查命令

手动检查和提交前检查使用**同一套规则**：

| 命令 | 检查范围 | 说明 |
|------|----------|------|
| `npm run check-staged` | 暂存区 | 和提交前检查完全一样 |
| `npm run check` | 所有源文件（工作区） | 检查整个项目的代码质量 |
| `npm run validate` | 无 | 仅运行构建验证 |

## 检查失败处理

### 场景1：发现 console.log 等调试语句

```
Errors:
  - [main.js] Found debug statement: console.log
  - [main.js] Found debug statement: debugger
```

**处理方法：**

1. 找到并移除 `console.log`、`console.info`、`debugger`、`alert()` 等调试语句
2. 如需保留错误日志，请使用 `console.error`（不会被拦截）
3. 重新 `git add` 修复后的文件
4. 重新提交

### 场景2：发现硬编码敏感信息

```
Errors:
  - [config.js] Possible hardcoded password
  - [api.js] Possible hardcoded sensitive info
```

**处理方法：**

1. 将敏感信息移至环境变量或配置文件
2. 确保配置文件已加入 `.gitignore`
3. 使用 `.env` 文件管理敏感信息
4. 确认敏感信息不会被提交

### 场景3：发现大文件

```
Errors:
  - [assets/big-image.png] File too large (5.23 MB), avoid committing large files
```

**处理方法：**

1. 使用 CDN 或对象存储服务托管大文件
2. 压缩图片资源
3. 将大文件加入 `.gitignore`

### 场景4：构建失败

```
❌  Build failed. Commit aborted.
```

**处理方法：**

1. 查看终端输出的具体错误信息
2. 修复代码问题
3. 本地运行 `npm run build` 验证修复成功
4. 重新提交

## 临时跳过检查

**注意：不建议跳过检查，应尽量修复问题。**

如确需临时跳过检查：

```bash
git commit --no-verify -m "commit message"
```

## 常用命令汇总

| 命令 | 说明 |
|------|------|
| `npm run check` | 手动检查所有源文件（工作区） |
| `npm run check-staged` | 手动检查暂存区（和提交前检查一样） |
| `npm run validate` | 手动运行构建验证 |
| `npm run build` | 运行生产构建 |
| `npm run setup-hooks` | 手动配置 Git hooks（一般不需要） |

## 检查规则文件位置

- Git hooks: `.githooks/pre-commit`
- 代码检查脚本: `.githooks/check-code.ps1`
- 自动配置脚本: `setup-hooks.ps1`
