"""Choose which river reaches can be watched from space, using the data alone.

Research: it picked the reaches. Several of its modules are reused by step 1 (READ).

In:  Sentinel-2 scene classification (SCL) and bands, rain, and documented events per site.
Out: each candidate's score and NDTI series under docs/site-screening/results/.

Stage 1 reads only the scene classification layer (SCL) to measure how often each reach can be
observed; stage 2 computes the Normalized Difference Turbidity Index (NDTI, a relative index) on
the best reaches and checks documented events against it. The method is pre-registered in
``docs/site-screening/method.md``; every threshold lives in ``pipeline/screening.yaml`` and every
site in ``pipeline/sites/``.
"""
