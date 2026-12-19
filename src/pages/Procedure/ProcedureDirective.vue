<template>
   <v-row class="m-0">
      <v-col
         cols="12"
         lg="2"
         sm="6">
         <ListTitle v-bind:header="t('app.source')" />
         <SelectInput
            v-model="directive.source"
            v-model:filter-raw="sourceFilter"
            v-bind:items="sourceAll"
            v-bind:loading="sourceLoading"
            avatar-image="image"
            hide-details
            item-title="name"
            return-object
            @empty="sourceDialog?.open(undefined, sourceFilter)"
            @update:model-value="resetHandler" />
      </v-col>
      <v-col
         cols="12"
         lg="2"
         sm="6">
         <ListTitle v-bind:header="t('app.source')" />
         <SelectInput
            v-model="directive.no"
            v-bind:filter="false"
            v-bind:items="abbr"
            v-bind:loading="sourceLoading"
            hide-details
            item-title="name"
            @update:model-value="updateHandler" />
      </v-col>
      <v-col
         cols="12"
         lg="2"
         sm="6">
         <ListTitle v-bind:header="t('enum.responsible', 2)" />
         <SelectInput
            v-model="directive.responsible_list"
            v-model:filter-raw="employeeFilter"
            v-bind:count="1"
            v-bind:filter="['name', 'surname']"
            v-bind:items="responsibleAll"
            v-bind:loading="responsibleLoading"
            hide-details
            multiple
            return-object
            @empty="employeeDialog?.open(undefined, employeeFilter, EEmployeeType.responsible, directive.source?.id)">
            <template v-slot:title="{ item }">{{ item.name }} {{ item.surname }}</template>
            <template v-slot:subtitle="{ item }">
               <div class="max-w-80 truncate">{{ item.title }}</div>
            </template>
            <template v-slot:selection="{ item }">{{ item.name }} {{ item.surname }}</template>
         </SelectInput>
      </v-col>
      <v-col
         cols="12"
         lg="2"
         sm="6">
         <ListTitle v-bind:header="t('app.equipment', 2)" />
         <SelectInput
            v-model="directive.equipment_list"
            v-model:filter-raw="equipmentFilter"
            v-bind:count="1"
            v-bind:items="equipmentAll"
            v-bind:loading="equipmentLoading"
            avatar-image="image"
            hide-details
            item-title="name"
            multiple
            return-object
            @empty="equipmentDialog?.open(undefined, equipmentFilter, directive.source?.id)" />
      </v-col>
      <v-col
         cols="12"
         lg="4"
         sm="6">
         <ImageDrag
            v-model="directive.equipment_list"
            v-bind:group="`equipment_list_${index}`"
            class="border-thin flex h-full items-center gap-2 overflow-x-scroll rounded-sm px-1"
            size="44" />
      </v-col>
   </v-row>

   <v-row class="m-0">
      <v-col
         lg="5"
         sm="6">
         <ListTitle v-bind:header="t('enum.application')" />
         <v-menu
            v-model="applicationMethodMenu"
            v-bind:close-on-content-click="false"
            v-bind:open-on-click="false"
            max-width="320">
            <template v-slot:activator="{ props: slotProps }">
               <v-textarea
                  v-model="directive.application_method"
                  v-bind="slotProps"
                  v-bind:loading="methodLoading"
                  hide-details
                  no-resize
                  @click="!directive.application_method && directive.source?.id && (applicationMethodMenu = true)"
                  @click:clear="application_method = null" />
            </template>
            <v-list>
               <v-list-item
                  v-for="item in applicationMethod"
                  @click="applicationMethodSelect(item)">
                  <v-list-item-title class="whitespace-normal">{{ replaceHandler(item.content) }}</v-list-item-title>
               </v-list-item>
            </v-list>
         </v-menu>
      </v-col>
      <v-col
         lg="5"
         sm="6">
         <ListTitle v-bind:header="t('enum.control')" />
         <v-menu
            v-model="controlMethodMenu"
            v-bind:close-on-content-click="false"
            v-bind:open-on-click="false"
            max-width="320">
            <template v-slot:activator="{ props: slotProps }">
               <v-textarea
                  v-model="directive.control_method"
                  v-bind="slotProps"
                  v-bind:loading="methodLoading"
                  hide-details
                  no-resize
                  @click="!directive.control_method && directive.source?.id && (controlMethodMenu = true)"
                  @click:clear="control_method = null" />
            </template>
            <v-list>
               <v-list-item
                  v-for="item in controlMethod"
                  @click="controlMethodSelect(item)">
                  <v-list-item-title class="whitespace-normal">{{ replaceHandler(item.content) }}</v-list-item-title>
               </v-list-item>
            </v-list>
         </v-menu>
      </v-col>
      <v-col
         lg="2"
         sm="12">
         <div class="flex items-center justify-end">
            <div class="directive-action not-grabbing:[.drag-list:hover_.directive-action]:opacity-100 flex w-22.5 items-center justify-between opacity-0 transition-opacity">
               <v-chip
                  density="comfortable"
                  variant="plain">
                  {{ props.index + 1 }}
               </v-chip>
               <v-btn
                  v-tooltip:top="t('app.copy')"
                  density="compact"
                  icon="$copy"
                  variant="plain"
                  @click="props.onCopy?.(props.index)" />
               <v-btn
                  v-tooltip:top="t('app.delete')"
                  density="compact"
                  icon="$trash"
                  variant="plain"
                  @click="props.onDelete?.(props.index)" />
            </div>
            <v-divider
               class="mx-2"
               vertical />
            <v-icon
               class="handle not-grabbing:cursor-n-resize opacity-[0.60]"
               density="compact"
               icon="$dotsVertical"
               size="small"
               variant="plain" />
         </div>
      </v-col>
   </v-row>
</template>

<script lang="ts" setup>
import ImageDrag from "@/components/Drag/ImageDrag.vue";
import SelectInput from "@/components/Form/SelectInput.vue";
import ListTitle from "@/components/List/ListTitle.vue";
import type EmployeeDialog from "@/pages/Employee/EmployeeDialog.vue";
import type EquipmentDialog from "@/pages/Equipment/EquipmentDialog.vue";
import type SourceDialog from "@/pages/Source/SourceDialog.vue";
import { useGetEmployeeBySource } from "@/services/EmployeeService";
import { useGetEquipmentBySource } from "@/services/EquipmentService";
import { IMethod, useGetMethodBySource } from "@/services/MethodService";
import { IProcedureDirective } from "@/services/ProcedureService";
import { useGetSourceAll } from "@/services/SourceService";

type TProps = {
   index: number;
   onDelete?: (index: number) => void;
   onCopy?: (index: number) => void;
   sourceDialog?: InstanceType<typeof SourceDialog>;
   employeeDialog?: InstanceType<typeof EmployeeDialog>;
   equipmentDialog?: InstanceType<typeof EquipmentDialog>;
};

// hooks
const { t } = useI18n();

// states
const props = defineProps<TProps>();
const directive = defineModel<IProcedureDirective>("directive", { type: Object, default: {} });
const loading = defineModel("loading", { type: Boolean });
const sourceId = computed(() => directive.value.source?.id);
const enabled = computed(() => !!sourceId.value);
const abbr = computed(() => {
   if (!sourceId.value) {
      return [];
   }

   const prefix = sourceAll.value?.find((source) => source.id === sourceId.value)?.abbr;
   if (!prefix) {
      return [];
   }

   return Array.from({ length: 20 }, (_, i) => ({
      id: i + 1,
      name: `${prefix}${i + 1}`
   }));
});
const sourceFilter = ref();
const employeeFilter = ref();
const equipmentFilter = ref();
const application_method = ref();
const applicationMethodMenu = ref(false);
const applicationMethod = computed(() => methodAll.value?.filter((item) => item.type === EMethodType.application));
const control_method = ref();
const controlMethodMenu = ref(false);
const controlMethod = computed(() => methodAll.value?.filter((item) => item.type === EMethodType.control));

// services
const { data: sourceAll, isLoading: sourceLoading } = useGetSourceAll();
const { data: responsibleAll, isLoading: responsibleLoading } = useGetEmployeeBySource({
   enabled: enabled,
   params: {
      id: sourceId
   }
});
const { data: equipmentAll, isLoading: equipmentLoading } = useGetEquipmentBySource({
   enabled: enabled,
   params: {
      id: sourceId
   }
});
const { data: methodAll, isLoading: methodLoading } = useGetMethodBySource({
   enabled: enabled,
   params: {
      id: sourceId
   }
});

// handlers
const replaceHandler = (content: string) => {
   if (!content) {
      return "";
   }
   return replaceString(content, [
      sourceAll.value?.find((source) => {
         return source.id === sourceId.value;
      })?.name,
      abbr.value.find((abbr) => {
         return abbr.id === directive.value.no;
      })?.name
   ]);
};

const updateHandler = () => {
   if (application_method.value) {
      directive.value.application_method = replaceHandler(application_method.value);
   }

   if (control_method.value) {
      directive.value.control_method = replaceHandler(control_method.value);
   }
};

const resetHandler = () => {
   directive.value.no = undefined as unknown as number;
   directive.value.responsible_list = [];
   directive.value.equipment_list = [];
   directive.value.application_method = "";
   directive.value.control_method = "";
   application_method.value = null;
   control_method.value = null;
};

const applicationMethodSelect = (item: IMethod) => {
   application_method.value = item.content;
   directive.value.application_method = replaceHandler(item.content);
};

const controlMethodSelect = (item: IMethod) => {
   control_method.value = item.content;
   directive.value.control_method = replaceHandler(item.content);
};

onMounted(() => {
   loading.value = false;
});
</script>
