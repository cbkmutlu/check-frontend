<template>
   <Container v-bind:loading="isLoading">
      <Header>
         <template v-slot:title>{{ t("app.methodList") }}</template>
         <template v-slot:append>
            <SearchInput v-model="filter" />
            <v-btn
               v-bind:disabled="isLoading"
               v-bind:text="t('app.add')"
               color="primary"
               density="default"
               variant="flat"
               @click="methodDialog?.open()" />
         </template>
      </Header>

      <Content>
         <DataTable
            v-bind:filter="filter"
            v-bind:headers="headers"
            v-bind:items="methodAll"
            @row-delete="deleteHandler"
            @row-edit="methodDialog?.open($event)">
            <template v-slot:item.type.name="{ item }">
               <v-chip v-bind:color="{ [EMethodType.application]: 'primary', [EMethodType.control]: 'success' }[item.type.code]">
                  {{ item.type.name }}
               </v-chip>
            </template>

            <template v-slot:item.source_list="{ item }">
               {{ item.source_list && item.source_list.map((source: any) => source.name).join(", ") }}
            </template>
         </DataTable>
      </Content>

      <MethodDialog ref="methodDialog" />
   </Container>
</template>

<script lang="ts" setup>
import SearchInput from "@/components/Form/SearchInput.vue";
import Container from "@/components/Page/Container.vue";
import Content from "@/components/Page/Content.vue";
import Header from "@/components/Page/Header.vue";
import DataTable from "@/components/Table/DataTable.vue";
import { IMethod, useDeleteMethod, useGetMethodAll } from "@/services/MethodService";
const MethodDialog = defineAsyncComponent(() => import("@/pages/Method/MethodDialog.vue"));
type TMethodType = IMethod & {
   type: {
      code: number;
      name: string;
   };
};

// hooks
const { t } = useI18n();
const snackbarStore = useSnackbarStore();
const confirmStore = useConfirmStore();

// states
const filter = ref();
const headers = computed((): THeader<TMethodType>[] => [
   { title: t("app.description"), minWidth: 250, key: "content" },
   { title: t("app.type"), width: 175, key: "type.name" },
   { title: t("app.source", 2), minWidth: 200, key: "source_list" },
   { title: t("app.createDate"), key: "created_at", width: 150, date: "fullDate" },
   { title: t("app.updateDate"), key: "updated_at", width: 150, date: "fullDate" },
   { key: "actions", width: 60 }
]);
const methodDialog = ref<InstanceType<typeof MethodDialog>>();

// services
const methodAll = ref([] as TMethodType[]);
const { isLoading } = useGetMethodAll({
   onSuccess: (list) => {
      methodAll.value = list.map((item) => ({
         ...item,
         type: {
            code: item.type,
            name: t(`enum.${EMethodType[item.type]}`)
         } as unknown as any
      }));
   }
});
const { mutateAsync: deleteMethod } = useDeleteMethod();

// handlers
const deleteHandler = async (item: IMethod) => {
   try {
      const confirm = await confirmStore.open({
         title: t("app.confirm"),
         content: t("app.deleteRecord")
      });

      if (confirm) {
         await deleteMethod({ id: item.id });
         snackbarStore.success(t("app.recordDeleted"));
      }
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      confirmStore.close();
   }
};
</script>
