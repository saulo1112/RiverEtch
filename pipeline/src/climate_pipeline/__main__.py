"""Run the pipeline as ``python -m climate_pipeline``, the same as the ``climate-pipeline`` command.

In:  the command line.
Out: whatever the command does (see cli.py).
"""

from climate_pipeline.cli import main

raise SystemExit(main())
