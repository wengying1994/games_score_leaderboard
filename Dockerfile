FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt -i https://mirrors.tuna.tsinghua.edu.cn/pypi/web/simple

COPY app.py .

# 复制静态文件
COPY static/ ./static/

# 创建数据目录
RUN mkdir -p /data

# 暴露端口
EXPOSE 5000

# 启动命令
CMD ["python", "app.py"]