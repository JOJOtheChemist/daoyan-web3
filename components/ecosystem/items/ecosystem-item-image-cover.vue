<template>
	<view class="image-cover" :class="{ 'is-large': isLarge }">
		<image :src="image" mode="aspectFill" class="cover-img"></image>
		<view v-if="tag" class="tag-badge" :style="{ backgroundColor: tagColor || 'rgba(0,0,0,0.6)' }">
			{{ tag }}
		</view>
	</view>
</template>

<script>
export default {
	name: 'NightItemImageCover',
	props: {
		image: String,
		tag: String,
		tagColor: String,
		isLarge: {
			type: Boolean,
			default: false
		}
	}
}
</script>

<style scoped>
.image-cover {
	position: relative;
	width: 100%;
}

.cover-img {
	width: 100%;
	height: 300rpx; /* Default height for double column */
	display: block;
}

.is-large .cover-img {
	height: 320rpx; /* Aggressively reduced from 440rpx */
}

.tag-badge {
	position: absolute;
	top: 8px;
	left: 8px;
	padding: 4px 8px;
	border-radius: 8px;
	font-size: 10px;
	font-weight: bold;
	color: #FFFFFF;
	backdrop-filter: blur(4px);
}
</style>
