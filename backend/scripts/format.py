#!/usr/bin/env python3
"""
백엔드 코드 자동 포매팅 스크립트
이 스크립트는 Black과 isort를 사용하여 코드를 자동으로 포매팅합니다.
"""

import subprocess
import sys
from pathlib import Path
from typing import List


def run_command(command: List[str], description: str) -> bool:
    """명령어를 실행하고 결과를 반환합니다."""
    print(f"\n🔧 {description}...")
    try:
        result = subprocess.run(
            command,
            check=False,
            cwd=Path(__file__).parent,
        )

        if result.returncode == 0:
            print(f"✅ {description} 완료")
            return True
        else:
            print(f"❌ {description} 실패 (종료 코드: {result.returncode})")
            return False

    except Exception as e:
        print(f"❌ {description} 실행 중 오류: {e}")
        return False


def main():
    """메인 실행 함수"""
    print("🎨 백엔드 코드 자동 포매팅 시작")

    all_success = True

    # 1. isort로 import 정렬
    success = run_command(["isort", "app/"], "Import 구문 정렬")
    if not success:
        all_success = False

    # 2. Black으로 코드 포매팅
    success = run_command(["black", "app/"], "Black 코드 포매팅")
    if not success:
        all_success = False

    print("\n" + "=" * 50)
    if all_success:
        print("🎉 코드 포매팅이 완료되었습니다!")
        print("이제 코드가 일관된 스타일로 포매팅되었습니다.")
    else:
        print("⚠️  포매팅 중 일부 문제가 발생했습니다.")

    return 0 if all_success else 1


if __name__ == "__main__":
    sys.exit(main())
