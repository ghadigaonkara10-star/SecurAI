# SecurAI - AI Image & Deepfake Detection Module (v1.0)

This module provides a computer vision pipeline for detecting synthetic, AI-generated images (Midjourney, DALL-E 3, Stable Diffusion, Flux, Deepfakes) and distinguishing them from authentic photographs.

---

## 📁 Repository Structure

```
ai/
├── config.py             # Hyperparameters, paths, threshold configs
├── dataset_prep.py       # Dataset cleaning, deduplication, 70/15/15 split
├── train.py             # Transfer learning (EfficientNet/ResNet/MobileNet)
├── evaluate.py          # Metrics (F1, AUC, Confusion Matrix, Compression Test)
├── predict.py           # Calibrated inference engine
└── models/              # Saved model weights (.h5) & meta JSON
```

---

## 🚀 Pipeline Workflow

### 1. Dataset Preparation & Cleaning
- **Validation**: Checks image integrity and converts images to standard RGB.
- **Deduplication**: Uses MD5 perceptual hashing to eliminate duplicate samples.
- **Split Ratio**: 70% Training, 15% Validation, 15% Testing with strict zero-leakage constraints between sources.

```bash
python -m ai.dataset_prep
```

### 2. Model Training & Fine-Tuning
- **Architecture**: Transfer learning with EfficientNetB0 (or ResNet50V2 / MobileNetV3Large).
- **Augmentation**: Horizontal flips, random zoom, brightness, contrast adjustments, and JPEG compression simulation.
- **2-Phase Optimization**: 
  1. Freeze backbone & train classification head.
  2. Unfreeze top layers for fine-tuning at lower learning rate ($10^{-5}$).

```bash
python -m ai.train
```

### 3. Model Evaluation & Stress Testing
Calculates:
- Accuracy, Precision, Recall, F1 Score, ROC-AUC
- Per-class metrics for `REAL` vs `AI_GENERATED`
- Compression robustness stress test (JPEG compression at 50% quality)

```bash
python -m ai.evaluate
```

---

## ⚖️ Model Limitations & Disclaimers

1. **Probabilistic Nature**: AI image detection is non-deterministic. Results are presented as probabilistic indicators ("Likely AI-Generated", "Likely Authentic", or "Uncertain") rather than absolute guarantees.
2. **Generalization to New Models**: Image generators evolve rapidly. Models trained on current diffusion architectures should be periodically retrained on emerging generators (e.g., Flux, Sora, Midjourney v7).
3. **Post-Processing & Editing**: Heavy downscaling, screenshots, or severe social media compression can reduce detection confidence.

---

## 🔄 Retraining Instructions

1. Add new dataset samples to `ai/datasets/real` and `ai/datasets/ai_generated`.
2. Run `python -m ai.dataset_prep` to regenerate the clean split.
3. Update `MODEL_VERSION` in `ai/config.py` (e.g., `'v1.1'`).
4. Execute `python -m ai.train` to train and save the updated weights.
