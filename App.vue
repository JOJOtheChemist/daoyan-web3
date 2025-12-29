<script>
	export default {
		onLaunch: function() {
			console.log('App Launch')
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	/*每个页面公共css */
	
	/* 全局 box-sizing */
	view, scroll-view, text {
		box-sizing: border-box;
	}
	
	/* 全局隐藏滚动条 */
	page {
		-ms-overflow-style: none; /* IE 和 Edge */
		scrollbar-width: none; /* Firefox */
	}
	
	page::-webkit-scrollbar {
		display: none; /* Chrome, Safari, Opera */
		width: 0;
		height: 0;
	}
	
	/* 隐藏所有滚动容器的滚动条 */
	scroll-view::-webkit-scrollbar,
	.scroll-container::-webkit-scrollbar,
	::-webkit-scrollbar {
		display: none;
		width: 0;
		height: 0;
	}
</style>
