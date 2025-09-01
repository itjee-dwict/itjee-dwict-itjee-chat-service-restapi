import React from 'react';
import { ChevronDownIcon, AdjustmentsHorizontalIcon, PlusIcon } from '@heroicons/react/24/outline';

interface Highlight {
  title: string;
  description: string;
  time: string;
  category: string;
  trend: string;
}
interface Report {
  title: string;
  description: string;
  readTime: string;
  category: string;
  status: string;
}
interface Agent {
  name: string;
  description: string;
  icon: React.ReactNode;
  active: boolean;
}
interface Video {
  title: string;
  channel: string;
  duration: string;
  views: string;
  thumbnail: string;
}

interface ChatWidgetsProps {
  todayHighlights: Highlight[];
  todayReports: Report[];
  todayAgents: Agent[];
  recommendedVideos: Video[];
  FooterComponent?: React.ReactNode;
}

const ChatWidgets: React.FC<ChatWidgetsProps> = ({
  todayHighlights,
  todayReports,
  todayAgents,
  recommendedVideos,
  FooterComponent,
}) => (
  <>
    <div className="mt-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 오늘의 하이라이트 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center mb-4">
            <ChevronDownIcon className="w-6 h-6 text-yellow-500 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">오늘의 하이라이트</h3>
          </div>
          <div className="space-y-4">
            {todayHighlights.map((highlight, index) => (
              <div key={index} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-1">{highlight.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{highlight.description}</p>
                    <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                      <span className="mr-1">{highlight.time}</span>
                      <span className="mx-2">•</span>
                      <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded">{highlight.category}</span>
                    </div>
                  </div>
                  <div className="text-green-600 dark:text-green-400 text-sm font-medium">{highlight.trend}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* 오늘의 리포트 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center mb-4">
            <ChevronDownIcon className="w-6 h-6 text-blue-500 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">오늘의 리포트</h3>
          </div>
          <div className="space-y-4">
            {todayReports.map((report, index) => (
              <div key={index} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-1">{report.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{report.description}</p>
                    <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                      <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded mr-2">{report.category}</span>
                      <span>{report.readTime}</span>
                    </div>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${report.status === '완료' ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300' : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300'}`}>{report.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* 오늘의 에이전트 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center mb-4">
            <ChevronDownIcon className="w-6 h-6 text-green-500 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">오늘의 에이전트</h3>
          </div>
          <div className="space-y-4">
            {todayAgents.map((agent, index) => (
              <div key={index} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-start">
                  <div className="p-2 bg-gray-200 dark:bg-gray-600 rounded-lg mr-3">{agent.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center mb-1">
                      <h4 className="font-medium text-gray-900 dark:text-white">{agent.name}</h4>
                      <div className={`ml-2 w-2 h-2 rounded-full ${agent.active ? 'bg-green-500' : 'bg-gray-400'}`} />
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{agent.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* 맞춤 추천 영상 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center mb-4">
            <ChevronDownIcon className="w-6 h-6 text-red-500 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">맞춤 추천 영상</h3>
          </div>
          <div className="space-y-4">
            {recommendedVideos.map((video, index) => (
              <div key={index} className="flex items-start p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors cursor-pointer">
                <div className="relative flex-shrink-0 mr-3">
                  <img src={video.thumbnail} alt={video.title} className="w-20 h-14 object-cover rounded" />
                  <div className="absolute bottom-1 right-1 bg-black bg-opacity-80 text-white text-xs px-1 rounded">{video.duration}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 dark:text-white text-sm leading-tight mb-1">{video.title}</h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">{video.channel}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">조회수 {video.views}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    {FooterComponent}
  </>
);

export default ChatWidgets;
