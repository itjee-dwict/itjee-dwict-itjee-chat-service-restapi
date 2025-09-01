import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

/**
 * 문의하기 페이지 컴포넌트
 *
 * 회원가입과 동일한 스타일의 폼을 제공합니다.
 */
const Contact: React.FC = () => {

  const [form, setForm] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 입력값 변경 핸들러
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 폼 제출 핸들러
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setIsSent(false);
    // 실제 문의 전송 로직은 API 연동 필요
    setTimeout(() => {
      setIsLoading(false);
      setIsSent(true);
    }, 1200);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 px-4">
      <div className="w-full max-w-lg bg-white/90 dark:bg-gray-900/90 rounded-2xl shadow-xl p-8 md:p-12 mx-auto">
        <h1 className="text-3xl font-bold text-center text-gray-900 dark:text-gray-100 mb-6">문의하기</h1>
        <p className="text-gray-600 dark:text-gray-300 text-center mb-8">서비스 이용 중 궁금한 점이나 불편사항이 있으신가요? 아래 양식으로 문의해 주세요.</p>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">이름 *</label>
            <Input
              id="name"
              name="name"
              type="text"
              placeholder="이름을 입력하세요"
              value={form.name}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="w-full"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">이메일 *</label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="이메일 주소를 입력하세요"
              value={form.email}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="w-full"
            />
          </div>
          <div>
            <label htmlFor="message" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">문의 내용 *</label>
            <textarea
              id="message"
              name="message"
              placeholder="문의하실 내용을 입력해 주세요"
              value={form.message}
              onChange={handleChange}
              required
              disabled={isLoading}
              className="w-full min-h-[120px] rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition resize-none overflow-hidden"
              rows={4}
              style={{height: 'auto'}}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  const target = e.target as HTMLTextAreaElement;
                  // 커서가 마지막 줄에 있는지 확인
                  const value = target.value;
                  const selectionStart = target.selectionStart;
                  // selectionStart까지의 텍스트에서 줄 개수 계산
                  const beforeCursor = value.slice(0, selectionStart);
                  const totalLines = value.split('\n').length;
                  const cursorLine = beforeCursor.split('\n').length;
                  if (cursorLine === totalLines) {
                    // 마지막 줄에서 엔터를 누른 경우에만 높이 조절
                    setTimeout(() => {
                      target.style.height = 'auto';
                      target.style.height = target.scrollHeight + 'px';
                    }, 0);
                  }
                }
              }}
            />
          </div>
          {error && <p className="text-red-600 text-sm text-center">{error}</p>}
          {isSent && <p className="text-green-600 text-sm text-center">문의가 정상적으로 접수되었습니다. 빠른 시일 내에 답변드리겠습니다.</p>}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 text-lg font-semibold bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white shadow-lg rounded-xl transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <span className="animate-spin mr-2">⏳</span>
                문의 전송 중...
              </>
            ) : (
              '문의 보내기'
            )}
          </Button>
        </form>
        <div className="text-center mt-6">
          <p className="text-gray-600 dark:text-gray-400">
            계정이 없으신가요?{' '}
            <Link to="/register" className="text-blue-600 hover:text-blue-700 font-medium hover:underline focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded">
              회원가입
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Contact;
