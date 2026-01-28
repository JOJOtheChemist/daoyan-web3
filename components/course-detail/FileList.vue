<template>
	<view class="card">
		<view class="sec-header">
			<view class="sec-title">配套资料包</view>
			<text class="sec-sub">报名后解锁下载</text>
		</view>
		<view class="file-list">
			<view class="file-item" v-for="(file, idx) in files" :key="idx">
				<view class="file-icon" :class="file.typeClass">{{ file.type }}</view>
				<view class="file-info">
					<view class="file-name">{{ file.name }}</view>
					<text class="file-meta">{{ file.meta }}</text>
				</view>
				<view class="file-overlay" v-if="file.locked">🔒 报名解锁</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'FileList',
	props: {
		files: {
			type: Array,
			default: () => ([
				{ type: 'PDF', typeClass: 'icon-pdf', name: '品牌视觉 SOP 手册', meta: '12.5 MB · 独家干货', locked: true },
				{ type: 'Ai', typeClass: 'icon-ai', name: '源文件素材包 (100+)', meta: '108 MB · 可商用素材', locked: true },
			])
		}
	}
}
</script>

<style scoped>
.card {
	background: #121212;
	border-radius: 48rpx;
	padding: 40rpx;
	margin-bottom: 32rpx;
	box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.3);
	border: 1px solid rgba(255, 255, 255, 0.05);
}

.sec-header { 
	margin-bottom: 24rpx; 
	display: flex; align-items: center; justify-content: space-between; 
}

.sec-title { 
	font-size: 34rpx; font-weight: 800; display: flex; align-items: center; gap: 16rpx; 
	color: #F1F1F1;
}

.sec-title::before { content:''; width:8rpx; height:32rpx; background:#F9C830; border-radius:8rpx; }

.sec-sub { font-size: 22rpx; color: rgba(241, 241, 241, 0.5); }

.file-list { display: flex; flex-direction: column; gap: 20rpx; }

.file-item { display: flex; align-items: center; gap: 24rpx; padding: 24rpx; border: 2rpx solid rgba(255, 255, 255, 0.05); border-radius: 32rpx; position: relative; overflow: hidden; background: rgba(255, 255, 255, 0.02); }

.file-icon { width: 72rpx; height: 72rpx; border-radius: 16rpx; display: flex; align-items: center; justify-content: center; font-size: 20rpx; font-weight: 800; background: rgba(255, 255, 255, 0.05); color: #F1F1F1; }

.icon-pdf { background: rgba(108, 93, 211, 0.2); color: #A594FD; }
.icon-ai { background: rgba(139, 92, 246, 0.2); color: #B794FD; }

.file-name { margin-bottom: 6rpx; font-size: 26rpx; color: #F1F1F1; }
.file-meta { font-size: 20rpx; color: rgba(241, 241, 241, 0.5); }

.file-overlay { position: absolute; right: 24rpx; top: 24rpx; font-size: 22rpx; color: rgba(241, 241, 241, 0.4); }
</style>
