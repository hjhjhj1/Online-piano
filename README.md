# Online-piano
实现 带音频可视化与键盘演奏的在线钢琴
vue3+ TypeScript
状态管理仅 useReducer
样式 Tailwind CSS
录音：点击“● Rec”开始记录所有音符（起止时间、频率），点击“■ Stop”结束
回放：按“▶ Play”依次重新触发录音的音符，支持调节速度 0.5× ~ 2×
音量滑块与静音按钮，全局生效

点击没有音乐效果，点击rec没有录音，Play没有触发播放录音
Play没有触发播放录音