#!/usr/bin/env python3
"""
EEIS 审核报告邮件发送
使用 QQ 邮箱 SMTP
"""

import smtplib
import sys
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.utils import formatdate
from datetime import datetime

# 配置
SMTP_SERVER = "smtp.qq.com"
SMTP_PORT = 587
EMAIL_USER = "441884108@qq.com"
EMAIL_PASSWORD = "aujhbwtozyypbidb"  # QQ邮箱授权码

def send_email(to_addr, subject, content, cc_addr=None):
    """发送邮件"""
    try:
        msg = MIMEMultipart()
        msg['From'] = EMAIL_USER
        msg['To'] = to_addr
        if cc_addr:
            msg['Cc'] = cc_addr
        msg['Subject'] = subject
        msg['Date'] = formatdate(localtime=True)
        
        # 邮件正文
        msg.attach(MIMEText(content, 'plain', 'utf-8'))
        
        # 连接 SMTP 服务器
        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()
        server.login(EMAIL_USER, EMAIL_PASSWORD)
        
        recipients = [to_addr]
        if cc_addr:
            recipients.append(cc_addr)
        server.sendmail(EMAIL_USER, recipients, msg.as_string())
        server.quit()
        
        print(f"✅ 邮件发送成功: {to_addr}" + (f", 抄送: {cc_addr}" if cc_addr else ""))
        return True
    except Exception as e:
        print(f"❌ 邮件发送失败: {e}")
        return False

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("用法: python3 send-report-email.py <收件人> <主题> [内容] [--cc 抄送地址]")
        sys.exit(1)
    
    to_addr = sys.argv[1]
    subject = sys.argv[2]
    content = ""
    cc_addr = None
    
    # 解析参数
    args = sys.argv[3:]
    if "--cc" in args:
        cc_idx = args.index("--cc")
        if cc_idx + 1 < len(args):
            cc_addr = args[cc_idx + 1]
            args = args[:cc_idx] + args[cc_idx + 2:]
    
    if args:
        content = " ".join(args)
    
    # 如果内容从 stdin 读取
    if content == "-":
        content = sys.stdin.read()
    
    success = send_email(to_addr, subject, content, cc_addr)
    sys.exit(0 if success else 1)
