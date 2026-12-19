<template>
   <Container v-bind:loading="isLoading">
      <v-row>
         <v-col md="12">
            <Header>
               <template v-slot:title>{{ t("app.sourceList") }}</template>
               <template v-slot:append>
                  <v-btn
                     color="primary"
                     icon="$plus"
                     variant="flat"
                     @click="sourceDialog?.open()" />
               </template>
            </Header>

            <Content v-bind:loading="isPending">
               <v-list class="rounded-sm">
                  <v-list-item v-if="sourceAll?.length === 0">
                     <v-list-item-title>{{ t("app.noData") }}</v-list-item-title>
                  </v-list-item>

                  <ListDrag
                     v-else
                     v-model="sourceAll"
                     group="source"
                     show-order
                     subtitle="abbr"
                     @change="dragHandler"
                     @delete="deleteHandler"
                     @edit="(item) => sourceDialog?.open(item)" />
               </v-list>
            </Content>
         </v-col>
      </v-row>

      <SourceDialog ref="sourceDialog" />
   </Container>
</template>

<script lang="ts" setup>
import ListDrag from "@/components/Drag/ListDrag.vue";
import Container from "@/components/Page/Container.vue";
import Content from "@/components/Page/Content.vue";
import Header from "@/components/Page/Header.vue";
import { ISource, useDeleteSource, useGetSourceAll, useUpdateSourceOrder } from "@/services/SourceService";
const SourceDialog = defineAsyncComponent(() => import("@/pages/Source/SourceDialog.vue"));

// hooks
const { t } = useI18n();
const snackbarStore = useSnackbarStore();
const confirmStore = useConfirmStore();

// states
const sourceDialog = ref<InstanceType<typeof SourceDialog>>();

// services
const { raw: sourceAll, isLoading } = useGetSourceAll();
const { mutateAsync: deleteSource } = useDeleteSource();
const { mutateAsync: updateSourceOrder, isPending } = useUpdateSourceOrder();

// handlers
const deleteHandler = async (item: ISource) => {
   try {
      const confirm = await confirmStore.open({
         title: t("app.confirm"),
         content: t("app.deleteRecord")
      });

      if (confirm) {
         await deleteSource({ id: item.id });
         snackbarStore.success(t("app.recordDeleted"));
      }
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      confirmStore.close();
   }
};

const dragHandler = async () => {
   const origin = sourceAll.value.map((item) => ({ ...item }));
   sourceAll.value = sourceAll.value.map((item, index) => ({ ...item, order: index + 1 }));

   const changed = sourceAll.value?.filter((i) => origin.find((o) => o.id === i.id)?.order !== i.order);
   const payload: IOrderStore[] = changed.map((item) => ({ id: item.id, order: item.order }));

   await updateSourceOrder(payload);
};
</script>
