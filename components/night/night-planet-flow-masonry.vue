<template>
	<view class="masonry-container">
		<view class="masonry-column" v-for="(col, colIdx) in 2" :key="colIdx">
			<slot :name="'col-' + colIdx"></slot>
		</view>
	</view>
</template>

<script>
/**
 * Simple two-column masonry layout using slot-based distribution.
 * For true masonry in Vue2/Uni-app without heavy JS, we distribute items into columns.
 */
export default {
	name: 'NightPlanetFlowMasonry'
}
</script>

<style scoped>
.masonry-container {
	display: flex;
	gap: 12px;
	padding: 16px;
	background-color: transparent;
}

.masonry-column {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 0;
}
</style>
