#!/usr/bin/env python3
"""Build tests/fixture/data/pyqs/q2/fixture.js from pack.part.js, filling stems, options and metadata from the bank.
Usage: python3 -I tests/fixture/build_fixture.py BANK.md"""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
subprocess.run([sys.executable, "-I", os.path.join(os.path.dirname(HERE), "build_pack.py"), sys.argv[1],
                os.path.join(HERE, "pack.part.js"), os.path.join(HERE, "data", "pyqs", "q2", "fixture.js")], check=True)
