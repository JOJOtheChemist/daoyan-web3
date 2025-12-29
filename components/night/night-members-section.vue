<template>
	<view class="members-section">
		<view class="header">
			<text class="title">我们的一万名会员</text>
		</view>
		
		<view class="marquee-container">
			<!-- Row 1: Leftward -->
			<view class="marquee-row">
				<view class="marquee-track track-left">
					<!-- Duplicate content for seamless loop -->
					<view class="member-chip" v-for="(item, index) in 10" :key="'g1-a-'+index">
						<image :src="'https://i.pravatar.cc/150?u=' + (index + 50)" class="chip-avatar" mode="aspectFill"></image>
						<text class="chip-role">Designer</text>
					</view>
					<view class="member-chip" v-for="(item, index) in 10" :key="'g1-b-'+index">
						<image :src="'https://i.pravatar.cc/150?u=' + (index + 50)" class="chip-avatar" mode="aspectFill"></image>
						<text class="chip-role">Designer</text>
					</view>
				</view>
			</view>
			
			<!-- Row 2: Rightward -->
			<view class="marquee-row">
				<view class="marquee-track track-right">
					<view class="member-chip" v-for="(item, index) in 10" :key="'g2-a-'+index">
						<image :src="'https://i.pravatar.cc/150?u=' + (index + 80)" class="chip-avatar" mode="aspectFill"></image>
						<text class="chip-role">Founder</text>
					</view>
					<view class="member-chip" v-for="(item, index) in 10" :key="'g2-b-'+index">
						<image :src="'https://i.pravatar.cc/150?u=' + (index + 80)" class="chip-avatar" mode="aspectFill"></image>
						<text class="chip-role">Founder</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'NightMembersSection',
		data() {
			return {}
		}
	}
</script>

<style scoped>
	.members-section {
		/* margin-top: 24px; removed to rely on parent flex gap */
		padding-top: 24px;
		border-top: 1px solid rgba(255, 255, 255, 0.05);
	}
	
	.header {
		margin-bottom: 24px;
		text-align: center;
	}
	
	.title {
		font-weight: 700;
		font-size: 20px;
		color: #F1F1F1;
	}
	
	.marquee-container {
		display: flex;
		flex-direction: column;
		gap: 12px;
		overflow: hidden;
		width: 100%;
	}
	
	.marquee-row {
		position: relative;
		width: 100%;
		overflow: hidden;
		white-space: nowrap;
	}
	
	.marquee-track {
		display: inline-flex;
		gap: 12px;
		padding-right: 12px; /* Gap for the loop */
	}
	
	.track-left {
		animation: scroll-left 20s linear infinite;
	}
	
	.track-right {
		animation: scroll-right 25s linear infinite;
		/* Start from left offset to show movement right, need negative translate */
		transform: translateX(-50%); 
	}
	
	.member-chip {
		background-color: rgba(255, 255, 255, 0.05);
		border-radius: 9999px;
		padding: 4px 16px 4px 4px;
		border: 1px solid rgba(255, 255, 255, 0.05);
		display: flex;
		align-items: center;
		gap: 8px;
		flex-shrink: 0;
	}
	
	.chip-avatar {
		width: 24px;
		height: 24px;
		border-radius: 50%;
	}
	
	.chip-role {
		font-size: 12px;
		font-weight: 500;
		color: #d1d5db; /* gray-300 */
	}
	
	@keyframes scroll-left {
		0% {
			transform: translateX(0);
		}
		100% {
			transform: translateX(-50%); /* Assuming 2 sets of items, move half way */
		}
	}
	
	@keyframes scroll-right {
		0% {
			transform: translateX(-50%);
		}
		100% {
			transform: translateX(0);
		}
	}
</style>
