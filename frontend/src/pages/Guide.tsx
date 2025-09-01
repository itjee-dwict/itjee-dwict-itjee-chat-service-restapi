import React from 'react';

const Guide: React.FC = () => {

  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <h1 className="text-2xl font-bold mb-4">이용안내</h1>
      <p className="mb-2">대원 AI 비서 서비스 이용 방법과 주요 안내사항을 확인하세요.</p>
      <ul className="list-disc pl-6 text-gray-700 dark:text-gray-300">
        <li>회원가입 및 로그인 후 다양한 AI 기능을 이용할 수 있습니다.</li>
        <li>채팅, 활용사례, 문의하기 등 다양한 메뉴를 제공합니다.</li>
        <li>서비스 이용 중 문의사항은 언제든 문의하기 메뉴를 통해 남겨주세요.</li>
      </ul>
    </div>
  );
};

export default Guide;
