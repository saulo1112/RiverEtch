"""Check whether satellite readings match water samples on the Magdalena (study D15).

Research: not part of the five steps. It decided what the product is allowed to claim.

In:  snapshots of samples, images and stations under docs/magdalena-validation/.
Out: the calibration results and their MANIFEST, recomputed by CI (calibration.yml).

Preregistered in ``docs/magdalena-validation/calibration-preregistration.md``. ``fetch`` snapshots
every raw input with SHA-256 (network); ``run`` recomputes every result from those snapshots
(offline, also in CI); ``verify`` compares a recomputation with the committed MANIFEST.
"""
