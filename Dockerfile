# ComfyUI for RTX 3050 6GB — Python 3.11 + CUDA 12.1
FROM nvidia/cuda:12.1.0-runtime-ubuntu22.04

# Install Python 3.11
RUN apt-get update && apt-get install -y \
    python3.11 python3.11-pip python3.11-venv \
    git wget ffmpeg libgl1 \
    && rm -rf /var/lib/apt/lists/*

# Set Python 3.11 as default
RUN update-alternatives --install /usr/bin/python3 python3 /usr/bin/python3.11 1
RUN update-alternatives --install /usr/bin/python python /usr/bin/python3.11 1

# Install PyTorch with CUDA 12.1
RUN pip install --no-cache-dir \
    torch==2.5.1+cu121 \
    torchvision==0.20.1+cu121 \
    torchaudio==2.5.1+cu121 \
    --index-url https://download.pytorch.org/whl/cu121

# Verify CUDA
RUN python -c "import torch; print('CUDA:', torch.cuda.is_available()); print('GPU:', torch.cuda.get_device_name(0) if torch.cuda.is_available() else 'None')"

# Clone ComfyUI
WORKDIR /app
RUN git clone https://github.com/comfyanonymous/ComfyUI.git .

# Install ComfyUI requirements
RUN pip install --no-cache-dir -r requirements.txt

# Install video nodes
WORKDIR /app/custom_nodes
RUN git clone https://github.com/comfyanonymous/ComfyUI_WanVideo_wrapper.git && \
    pip install -r ComfyUI_WanVideo_wrapper/requirements.txt 2>/dev/null || true

RUN git clone https://github.com/Lightricks/ComfyUI-LTXVideo.git && \
    pip install -r ComfyUI-LTXVideo/requirements.txt 2>/dev/null || true

RUN git clone https://github.com/Kosinkadink/ComfyUI-VideoHelperSuite.git && \
    pip install -r ComfyUI-VideoHelperSuite/requirements.txt 2>/dev/null || true

# Create model directories
WORKDIR /app
RUN mkdir -p models/diffusion_models models/vae models/text_encoders models/clip

# Expose port
EXPOSE 8188

# Low VRAM launch for RTX 3050 6GB
ENV PYTORCH_CUDA_ALLOC_CONF=max_split_size_mb:512
CMD ["python", "main.py", "--listen", "0.0.0.0", "--port", "8188", "--preview-method", "auto", "--lowvram"]
