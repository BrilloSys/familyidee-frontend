<template>
    <div class="min-h-screen w-full max-w-full overflow-x-hidden bg-[#FBF6EE] lg:flex">
        <!-- Sidebar -->
        <Aside />

        <!-- Main content -->
        <main
            class="min-h-screen min-w-0 w-full flex-1 overflow-x-hidden bg-[#FBF6EE] px-4 pb-8 pt-20 sm:px-6 lg:px-8 lg:pt-7"
        >
            <div class="mx-auto w-full max-w-[1440px] min-w-0">
                <slot />
            </div>
        </main>
    </div>
</template>

<script setup lang="ts">
import Aside from '~/components/Dashboard/Aside.vue'
</script>