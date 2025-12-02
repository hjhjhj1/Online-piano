# Online-piano
实现 带音频可视化与键盘演奏的在线钢琴
vue3+ TypeScript
状态管理仅 useReducer
样式 Tailwind CSS
录音：点击“● Rec”开始记录所有音符（起止时间、频率），点击“■ Stop”结束
回放：按“▶ Play”依次重新触发录音的音符，支持调节速度 0.5× ~ 2×

打开页面报错Uncaught SyntaxError: The requested module '/node_modules/.vite/deps/vue.js?v=8999fd0a' does not provide an export named 'useReducer

报错 [vue/compiler-sfc] Unexpected token, expected "," (267:1)

一轮交互 最差