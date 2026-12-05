Over the past year, my research has centered on making visual generative models **faster**, **more controllable**, and **free from distribution or prior collapse** during distillation and adaptation. Below is a high-level summary connecting three of our recent papers.

---

## 1. Elastic Forcing: From Scores to Samples

Traditional few-step video distillation methods such as Distribution Matching Distillation (DMD) rely on score matching with an online fake-score network and a bidirectional diffusion teacher. In **From Scores to Samples: Elastic Forcing for Autoregressive Video Generation** ([arXiv:2609.35491](https://arxiv.org/abs/2609.35491)), we ask: *can we match rollout distributions directly against reference video samples?*

By operating in frozen representation spaces $\phi(\cdot)$ using Maximum Mean Discrepancy (MMD):

$$
\mathcal{L}_{\text{EF}}(\theta) = \mathrm{MMD}^2\big(\phi(x_\theta),\, \phi(y_{\text{ref}})\big)
$$

we avoid maintaining an online score critic, reduce memory and compute overhead, and enable **single-node training for a 14B-parameter autoregressive video model** while remaining compatible with existing Self-Forcing improvements.

---

## 2. MGFlow: Unifying Distributional Post-Training

For one-step image and text-to-image generation, **Unifying Distributional Training for One-Step Visual Generation** ([arXiv:2609.35763](https://arxiv.org/abs/2609.35763)) connects global distributional objectives to pointwise feature updates via Wasserstein gradient flow (WGF).

Modeling feature distributions with Gaussian mixtures (**MGFlow**) gives a principled update direction that outperforms Drifting and FD-loss experimentally across one-step image synthesis benchmarks.

---

## 3. Elastic TTT: Preserving Generative Priors During Video Editing

Test-time tuning (TTT) adapts a video diffusion model to a specific source video for editing, yet aggressive optimization easily causes **prior collapse**—overfitting to source motion/appearance and losing text controllability.

In **Elastic TTT: Prior-Preserving Test-Time Tuning for Video Editing** (Accepted to **AAAI 2027**, [arXiv:2607.21529](https://arxiv.org/abs/2607.21529)), we combine:

- **Target Distribution Regularization (TDR)** to anchor adapted features near the pretrained generative manifold;
- **Contrastive Classifier-Free Guidance (CFG)** to sharpen edit alignment;
- **Asynchronous Noise Scheduling** to balance fidelity and edit elasticity.

---

## Looking Ahead

Bridging controllable video generation with **interactive audio-visual modeling** (such as [InteracVid](https://arxiv.org/abs/2608.01157)) and **Embodied AI** world simulation is an exciting next direction. Stay tuned for more notes!
