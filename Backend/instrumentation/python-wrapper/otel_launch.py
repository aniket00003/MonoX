import sys

from opentelemetry.instrumentation.auto_instrumentation import run

if __name__ == "__main__":
    sys.argv = ["opentelemetry-instrument"] + sys.argv[1:]
    run()
