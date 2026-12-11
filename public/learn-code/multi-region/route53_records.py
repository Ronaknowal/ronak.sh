"""The lesson's GeoDNS set-up written as an Amazon Route 53 change batch.

Four latency records share one name. Each points at one region's entry
address, carries a SetIdentifier and the AWS region code, and is tied to a
health check, so Route 53 stops handing out a region whose check fails. The
TTL is 60 s, the ceiling Route 53's documentation recommends for records
with health checks.

This programme only builds and prints the request body. Sending it needs an
AWS account, a hosted zone and four health checks:

    import boto3
    boto3.client("route53").change_resource_record_sets(
        HostedZoneId="<your zone id>", ChangeBatch=change_batch())

The addresses are from the ranges reserved for documentation (RFC 5737).
"""
import json

NAME = "api.example.com"
TTL = 60
ENTRIES = [  # (set identifier, AWS region code, entry address, health check id)
    ("frankfurt", "eu-central-1", "192.0.2.10", "hc-frankfurt"),   # use your real health check IDs
    ("ireland", "eu-west-1", "192.0.2.20", "hc-ireland"),
    ("virginia", "us-east-1", "198.51.100.10", "hc-virginia"),
    ("tokyo", "ap-northeast-1", "203.0.113.10", "hc-tokyo"),
]


def change_batch():
    changes = []
    for set_id, region, address, health_check in ENTRIES:
        changes.append({
            "Action": "UPSERT",
            "ResourceRecordSet": {
                "Name": NAME,
                "Type": "A",
                "SetIdentifier": set_id,
                "Region": region,                 # what makes this a latency record
                "TTL": TTL,
                "ResourceRecords": [{"Value": address}],
                "HealthCheckId": health_check,    # unhealthy -> left out of answers
            },
        })
    return {"Comment": "latency-based routing with health checks", "Changes": changes}


batch = change_batch()
print(json.dumps(batch["Changes"][0], indent=2))
print(f"... and {len(batch['Changes']) - 1} more records like it:",
      ", ".join(c["ResourceRecordSet"]["Region"] for c in batch["Changes"][1:]))
