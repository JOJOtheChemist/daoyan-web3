<template>
	<view class="linked-event">
		<image :src="thumb" class="event-thumb" mode="aspectFill"></image>
		<view class="event-info">
			<text class="event-name">{{ name }}</text>
			<text class="event-date">往期回顾 · {{ date }}</text>
		</view>
	</view>
</template>

<script>
export default {
	name: 'NightItemLinkedEvent',
	props: {
		thumb: String,
		name: String,
		date: String
	}
}
</script>

<style scoped>
.linked-event {
	background: rgba(255, 255, 255, 0.08);
	backdrop-filter: blur(20px);
	-webkit-backdrop-filter: blur(20px);
	margin: 0 10px 10px;
	padding: 8px;
	border-radius: 12px;
	display: flex;
	align-items: center;
	gap: 8px;
	border: 1px solid rgba(255, 255, 255, 0.05);
}

.event-thumb {
	width: 28px;
	height: 28px;
	border-radius: 6px;
	background: #222;
}

.event-info {
	flex: 1;
	overflow: hidden;
}

.event-name {
	font-size: 10px;
	font-weight: 700;
	color: #F1F1F1;
	display: block;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.event-date {
	font-size: 8px;
	color: #64748B;
}
</style>
