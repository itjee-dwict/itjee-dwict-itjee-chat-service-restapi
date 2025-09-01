#!/usr/bin/env python3
"""
백엔드 코드 품질 검사 및 포매팅 스크립트
이 스크립트는 모든 린팅 도구를 실행하여 코드 품질을 검사하고 포매팅을 적용합니다.
"""

import subprocess
import sys
from pathlib import Path
from typing import List, Tuple


def run_command(command: List[str], description: str) -> Tuple[bool, str]:
    """명령어를 실행하고 결과를 반환합니다."""
    print(f"\n🔍 {description}...")
    try:
        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            check=False,
            cwd=Path(__file__).parent,
        )

        if result.returncode == 0:
            print(f"✅ {description} 성공")
            return True, result.stdout
        else:
            print(f"❌ {description} 실패")
            print(f"에러: {result.stderr}")
            print(f"출력: {result.stdout}")
            return False, result.stderr

    except Exception as e:
        print(f"❌ {description} 실행 중 오류: {e}")
        return False, str(e)


def main():
    """메인 실행 함수"""
    print("🚀 백엔드 코드 품질 검사 시작")

    all_success = True

    # 1. Black으로 코드 포매팅
    success, _ = run_command(
        ["black", "app/", "--check", "--diff"], "Black 코드 포매팅 검사"
    )
    if not success:
        print("💡 Black 포매팅 적용을 위해 다음 명령어를 실행하세요:")
        print("   black app/")
        all_success = False

    # 2. isort로 import 정렬 검사
    success, _ = run_command(
        ["isort", "app/", "--check-only", "--diff"], "Import 구문 정렬 검사"
    )
    if not success:
        print("💡 Import 정렬 적용을 위해 다음 명령어를 실행하세요:")
        print("   isort app/")
        all_success = False

    # 3. Flake8으로 코드 스타일 검사
    success, _ = run_command(["flake8", "app/"], "Flake8 코드 스타일 검사")
    if not success:
        all_success = False

    # 4. MyPy로 타입 검사
    success, _ = run_command(["mypy", "app/"], "MyPy 타입 검사")
    if not success:
        all_success = False

    # 5. Pytest로 테스트 실행
    success, _ = run_command(
        ["python", "-m", "pytest", "app/tests/", "-v"], "단위 테스트 실행"
    )
    if not success:
        all_success = False

    print("\n" + "=" * 50)
    if all_success:
        print("🎉 모든 검사를 통과했습니다!")
        sys.exit(0)
    else:
        print("⚠️  일부 검사에서 문제가 발견되었습니다.")
        print("위의 권장사항을 따라 문제를 해결해주세요.")
        sys.exit(1)


if __name__ == "__main__":
    main()
