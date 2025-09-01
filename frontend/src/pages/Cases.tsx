import React from 'react';

const Cases: React.FC = () => {

  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <h1 className="text-2xl font-bold mb-4">활용사례</h1>
      <ul className="space-y-4">
        <li className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <h2 className="font-semibold">1. 업무 자동화</h2>
          <p className="text-gray-700 dark:text-gray-300">AI를 활용한 반복 업무 자동화로 효율성 향상</p>
        </li>
        <li className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <h2 className="font-semibold">2. 실시간 고객 응대</h2>
          <p className="text-gray-700 dark:text-gray-300">챗봇을 통한 24시간 고객 문의 응대</p>
        </li>
        <li className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <h2 className="font-semibold">3. 문서 요약 및 번역</h2>
          <p className="text-gray-700 dark:text-gray-300">AI 기반 문서 요약, 번역, 정보 추출</p>
        </li>
      </ul>
    </div>
  );
};

export default Cases;
