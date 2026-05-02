@echo off
echo Downloading 6GB-VRAM optimized models...
echo.

:: Create directories
mkdir ComfyUI\models\diffusion_models 2>nul
mkdir ComfyUI\models\vae 2>nul
mkdir ComfyUI\models\text_encoders 2>nul
mkdir ComfyUI\models\clip 2>nul

:: Wan 2.1 1.3B (Lightweight, fits in 6GB)
echo [1/4] Downloading Wan 2.1 1.3B...
huggingface-cli download Wan-AI/Wan2.1-T2V-1.3B --local-dir ComfyUI\models\diffusion_models\Wan2.1-T2V-1.3B

:: Wan VAE
echo [2/4] Downloading Wan VAE...
huggingface-cli download Wan-AI/Wan2.1-VAE-1.3B --local-dir ComfyUI\models\vae\Wan2.1-VAE-1.3B

:: LTX-Video (Alternative, very efficient)
echo [3/4] Downloading LTX-Video...
huggingface-cli download Lightricks/LTX-Video --local-dir ComfyUI\models\diffusion_models\LTX-Video

:: Text encoder for Wan
echo [4/4] Downloading UMT5 text encoder...
huggingface-cli download google/umt5-xxl --local-dir ComfyUI\models\text_encoders\umt5-xxl

echo.
echo Done! Models downloaded to ComfyUI\models\
pause
