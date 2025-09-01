#!/usr/bin/env python3
"""Backend linting and formatting scripts."""

import subprocess
import sys
from pathlib import Path


def run_command(command: list[str], cwd: Path | None = None) -> int:
    """Run a command and return the exit code."""
    print(f"Running: {' '.join(command)}")
    result = subprocess.run(command, cwd=cwd)
    return result.returncode


def main():
    """Main function to run linting and formatting."""
    backend_dir = Path(__file__).parent.parent / "backend"

    if len(sys.argv) > 1 and sys.argv[1] == "--fix":
        # Format and fix code
        exit_codes = []

        # Run black formatting
        exit_codes.append(run_command(["black", "app", "scripts"], cwd=backend_dir))

        # Run ruff with fix
        exit_codes.append(
            run_command(["ruff", "check", "app", "scripts", "--fix"], cwd=backend_dir)
        )

        # Run pyright type checking
        exit_codes.append(run_command(["pyright", "app"], cwd=backend_dir))

        sys.exit(max(exit_codes))

    else:
        # Check only
        exit_codes = []

        # Check black formatting
        exit_codes.append(
            run_command(["black", "--check", "app", "scripts"], cwd=backend_dir)
        )

        # Run ruff check
        exit_codes.append(
            run_command(["ruff", "check", "app", "scripts"], cwd=backend_dir)
        )

        # Run pyright type checking
        exit_codes.append(run_command(["pyright", "app"], cwd=backend_dir))

        sys.exit(max(exit_codes))


if __name__ == "__main__":
    main()
