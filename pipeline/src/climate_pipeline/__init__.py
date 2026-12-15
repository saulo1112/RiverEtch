"""Read river turbidity from satellite images, estimate it, seal it and timestamp it.

Steps 1 to 3 of 5, and the Bitcoin half of step 4, happen in this package. The Ethereum anchor
is in contracts/, and step 5 (CHECK) also runs in the browser, in web/.

In:  Sentinel-2 and Landsat images, gauge readings and rain data, all from public sources.
Out: sealed records, hash-chained ledgers and Bitcoin timestamps.
"""

from importlib.metadata import version

__version__ = version("climate-pipeline")
