---
title: "开源免费远程服务器连接工具推荐"
description: "几款开源免费的远程服务器连接工具对比：终端、文件管理、跨平台支持一目了然。"
slug: open-source-remote-tools
date: 2026-07-29 16:54:42
categories:
    - 工具推荐
tags:
    - SSH
    - 远程连接
    - 工具
featured: true
---
## 综合推荐（Mac & Windows 都适用）

### 1. Electerm ⭐ 首推

- **开源协议**: MIT
- **平台**: macOS / Windows / Linux
- **GitHub**: https://github.com/electerm/electerm
- **特点**:
  - 终端 + SFTP 文件管理器 + 编辑器三合一
  - 左侧文件树直接浏览、上传、下载、编辑服务器文件
  - 支持 SSH/SFTP 连接，书签管理
  - 支持串口、快速命令、主题定制
  - UI 现代化，操作流畅
  - **下载注意**: 
    - Apple Silicon（M1/M2/M3/M4/M5 系列）→ 选 `arm64.dmg`
    - Intel 芯片 Mac → 选 `x64.dmg`
- **适合**: 想要一个工具同时搞定终端操作和文件管理的用户

---

## SSH 密钥配置指南（macOS / Linux）

连接多台服务器时，建议**每台服务器使用独立的密钥对**，方便管理和吊销。

### 1. 本地生成密钥对

```bash
# 语法：ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519_<别名> -C "备注"

# 示例：为阿里云服务器生成密钥
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519_aliyun_xzzcy -C "aliyun-ecs-xzzcy"

# 示例：为腾讯云服务器生成密钥
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519_tencent -C "tencent-cvm"

# 示例：为家庭 NAS 生成密钥
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519_nas -C "home-nas"
```

**参数说明：**

| 参数 | 含义 |
|------|------|
| `-t ed25519` | 密钥类型，Ed25519 比 RSA 更安全更快（推荐） |
| `-f ~/.ssh/id_ed25519_xxx` | 密钥文件路径+名称，用后缀区分不同服务器 |
| `-C "备注"` | 注释，方便在 `ssh-agent` 或服务器上识别 |

执行后会生成两个文件（以 aliyun 为例）：
- `~/.ssh/id_ed25519_aliyun` — **私钥**（自己保留，不要泄露）
- `~/.ssh/id_ed25519_aliyun.pub` — **公钥**（上传到服务器）

> 💡 提示：执行时会询问是否设置密码短语（passphrase），建议设置一个，多一层保护。

---

### 2. 配置 SSH Config（简化连接）

编辑 `~/.ssh/config`，让每条连接记住自己的密钥和参数：

```ssh-config
# 阿里云服务器
Host aliyun
    HostName 你的服务器IP或域名
    User root
    Port 22
    IdentityFile ~/.ssh/id_ed25519_aliyun
    ServerAliveInterval 60

# 腾讯云服务器
Host tencent
    HostName 你的服务器IP或域名
    User root
    Port 22
    IdentityFile ~/.ssh/id_ed25519_tencent
    ServerAliveInterval 60

# 家庭 NAS
Host nas
    HostName 192.168.1.100
    User admin
    Port 22
    IdentityFile ~/.ssh/id_ed25519_nas
    ServerAliveInterval 60
```

配置后只需 `ssh aliyun` 即可连接，不用每次输入 IP 和密钥路径。

---

### 3. 上传公钥到服务器

#### 方法一：ssh-copy-id（推荐，一行命令）

```bash
# 语法：ssh-copy-id -i ~/.ssh/id_ed25519_<别名>.pub <用户>@<服务器IP>

ssh-copy-id -i ~/.ssh/id_ed25519_aliyun.pub root@你的服务器IP
```

如果已经配置了 SSH Config，可以简化为：
```bash
ssh-copy-id -i ~/.ssh/id_ed25519_aliyun.pub aliyun
```

#### 方法二：手动复制（没有 ssh-copy-id 时）

```bash
# 1. 查看本地公钥内容
cat ~/.ssh/id_ed25519_aliyun.pub

# 2. SSH 登录服务器（首次用密码）
ssh root@你的服务器IP

# 3. 在服务器上执行
mkdir -p ~/.ssh
chmod 700 ~/.ssh
echo "粘贴你的公钥内容" >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys

# 4. 退出服务器
exit
```

#### 方法三：管道一行搞定

```bash
cat ~/.ssh/id_ed25519_aliyun.pub | ssh root@你的服务器IP "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

---

### 4. 验证密钥登录

```bash
# 使用 config 别名直接连接
ssh aliyun

# 或手动指定密钥
ssh -i ~/.ssh/id_ed25519_aliyun root@你的服务器IP
```

如果无需输入密码直接登录，说明密钥配置成功。

---

### 5. 安全加固（可选但推荐）

登录服务器后，建议关闭密码登录（确保密钥可用后再操作！）：

```bash
# 编辑 SSH 配置
sudo vim /etc/ssh/sshd_config

# 修改以下行：
PasswordAuthentication no
PubkeyAuthentication yes

# 重启 SSH 服务
sudo systemctl restart sshd
```

---

### 6. 密钥管理速查

| 操作 | 命令 |
|------|------|
| 列出本地所有密钥 | `ls ~/.ssh/id_*` |
| 查看公钥指纹 | `ssh-keygen -lf ~/.ssh/id_ed25519_aliyun.pub` |
| 更换密钥注释 | `ssh-keygen -c -C "新备注" -f ~/.ssh/id_ed25519_aliyun` |
| 添加到 ssh-agent | `ssh-add ~/.ssh/id_ed25519_aliyun` |
| 服务器端查看已授权密钥 | `cat ~/.ssh/authorized_keys` |
| 吊销某个密钥 | 在服务器上编辑 `~/.ssh/authorized_keys`，删除对应行 |
