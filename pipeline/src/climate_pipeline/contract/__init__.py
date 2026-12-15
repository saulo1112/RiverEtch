"""Define the records the pipeline publishes, and generate their JSON Schemas.

Serves step 3 of 5 (SEAL): each record type knows its fields, its rules and its hash.

In:  the values a record is built from.
Out: pydantic models, and the schemas under docs/schema/.
"""
